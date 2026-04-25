package com.commune.services;

import com.commune.config.CacheConfig;
import com.commune.dtos.*;
import com.commune.exception.DuplicateResourceException;
import com.commune.exception.ForbiddenException;
import com.commune.exception.ResourceNotFoundException;
import com.commune.models.*;
import com.commune.repositories.CommunityMemberRepository;
import com.commune.repositories.CommunityRepository;
import com.commune.repositories.UserRepository;
import com.commune.utils.SlugGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.io.PrintWriter;
import java.io.StringWriter;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CommunityService {

    private final CommunityRepository communityRepository;
    private final CommunityMemberRepository memberRepository;
    private final UserRepository userRepository;
    private final SlugGenerator slugGenerator;
    private final ActivityService activityService;
    private final NotificationService notificationService;
    private final EventService eventService;

    @Transactional
    public CommunityDTO createCommunity(CreateCommunityRequest req, UUID creatorId) {
        User creator = findUser(creatorId);
        String slug = slugGenerator.generateUniqueSlug(req.name());
        Community community = Community.builder()
            .name(req.name())
            .slug(slug)
            .description(req.description())
            .category(req.category())
            .avatarUrl(req.avatarUrl())
            .colorAccent(req.colorAccent())
            .emoji(req.emoji())
            .createdBy(creatorId)
            .build();
        communityRepository.save(community);

        CommunityMember ownerMembership = CommunityMember.builder()
            .community(community)
            .user(creator)
            .role(Role.OWNER)
            .build();
        memberRepository.save(ownerMembership);

        activityService.log(community, creator, ActionType.COMMUNITY_CREATED);
        return CommunityDTO.from(community, 1L);
    }

    @Cacheable(value = CacheConfig.COMMUNITY_CACHE, key = "#slug")
    @Transactional(readOnly = true)
    public CommunityDTO getCommunity(String slug) {
        Community c = findBySlug(slug);
        long count = memberRepository.countByCommunity(c);
        return CommunityDTO.from(c, count);
    }

    @Transactional(readOnly = true)
    public Page<CommunityDTO> listCommunities(String query, String category, Pageable pageable) {
        return communityRepository.findWithFilters(category, query, pageable)
            .map(c -> CommunityDTO.from(c, memberRepository.countByCommunity(c)));
    }

    @CacheEvict(value = CacheConfig.COMMUNITY_CACHE, key = "#slug")
    @Transactional
    public CommunityDTO updateCommunity(String slug, UpdateCommunityRequest req, UUID actorId) {
        Community community = findBySlug(slug);
        requireRole(community, actorId, Role.ADMIN);

        if (StringUtils.hasText(req.name())) community.setName(req.name());
        if (req.description() != null) community.setDescription(req.description());
        if (req.category() != null) community.setCategory(req.category());
        if (req.avatarUrl() != null) community.setAvatarUrl(req.avatarUrl());
        if (req.colorAccent() != null) community.setColorAccent(req.colorAccent());
        if (req.emoji() != null) community.setEmoji(req.emoji());

        communityRepository.save(community);
        activityService.log(community, findUser(actorId), ActionType.COMMUNITY_UPDATED);
        long count = memberRepository.countByCommunity(community);
        return CommunityDTO.from(community, count);
    }

    @CacheEvict(value = {CacheConfig.COMMUNITY_CACHE, CacheConfig.COMMUNITY_MEMBERS_CACHE}, allEntries = true)
    @Transactional
    public void deleteCommunity(String slug, UUID actorId) {
        Community community = findBySlug(slug);
        requireRole(community, actorId, Role.OWNER);
        communityRepository.delete(community);
    }

    @CacheEvict(value = CacheConfig.COMMUNITY_MEMBERS_CACHE, key = "#slug")
    @Transactional
    public CommunityMemberDTO addMember(String slug, AddMemberRequest req, UUID actorId) {
        Community community = findBySlug(slug);
        requireRole(community, actorId, Role.ADMIN);
        User target = findUser(req.userId());

        if (memberRepository.existsByCommunityAndUser(community, target)) {
            throw new DuplicateResourceException("User is already a member of this community");
        }

        Role role = req.role() != null ? req.role() : Role.MEMBER;
        CommunityMember member = CommunityMember.builder()
            .community(community)
            .user(target)
            .role(role)
            .build();
        memberRepository.save(member);

        User actor = findUser(actorId);
        activityService.log(community, actor, ActionType.MEMBER_JOINED, target.getId());
        notificationService.notify(target, NotificationType.MEMBER_JOINED, actor.getId(), community.getId(),
            actor.getUsername() + " added you to " + community.getName());
        eventService.broadcastMemberJoined(community.getId(), CommunityMemberDTO.from(member));

        return CommunityMemberDTO.from(member);
    }

    @CacheEvict(value = CacheConfig.COMMUNITY_MEMBERS_CACHE, key = "#slug")
    @Transactional
    public void removeMember(String slug, UUID targetUserId, UUID actorId) {
        Community community = findBySlug(slug);
        User target = findUser(targetUserId);

        boolean isSelf = actorId.equals(targetUserId);
        if (!isSelf) {
            requireRole(community, actorId, Role.ADMIN);
        }

        CommunityMember member = memberRepository.findByCommunityAndUser(community, target)
            .orElseThrow(() -> new ResourceNotFoundException("Member not found in community"));

        if (member.getRole() == Role.OWNER) {
            throw new ForbiddenException("Cannot remove the community owner");
        }

        memberRepository.delete(member);
        User actor = findUser(actorId);
        ActionType action = isSelf ? ActionType.MEMBER_LEFT : ActionType.MEMBER_REMOVED;
        activityService.log(community, actor, action, targetUserId);
        eventService.broadcastMemberLeft(community.getId(), targetUserId);
    }

    @CacheEvict(value = CacheConfig.COMMUNITY_MEMBERS_CACHE, key = "#slug")
    @Transactional
    public CommunityMemberDTO changeRole(String slug, UUID targetUserId, ChangeRoleRequest req, UUID actorId) {
        Community community = findBySlug(slug);
        CommunityMember actorMembership = getMembership(community, actorId);

        if (!actorMembership.getRole().canChangeRoleTo(req.role())) {
            throw new ForbiddenException("You cannot assign role " + req.role());
        }

        User target = findUser(targetUserId);
        CommunityMember targetMembership = memberRepository.findByCommunityAndUser(community, target)
            .orElseThrow(() -> new ResourceNotFoundException("Member not found"));

        if (targetMembership.getRole() == Role.OWNER) {
            throw new ForbiddenException("Cannot change the owner's role");
        }

        targetMembership.setRole(req.role());
        memberRepository.save(targetMembership);

        activityService.log(community, findUser(actorId), ActionType.ROLE_CHANGED, targetUserId);
        notificationService.notify(target, NotificationType.ROLE_CHANGED, actorId, community.getId(),
            "Your role in " + community.getName() + " was changed to " + req.role());
        eventService.broadcastRoleChanged(community.getId(), CommunityMemberDTO.from(targetMembership));

        return CommunityMemberDTO.from(targetMembership);
    }

    @Cacheable(value = CacheConfig.COMMUNITY_MEMBERS_CACHE, key = "#slug + '-' + #pageable.pageNumber")
    @Transactional(readOnly = true)
    public Page<CommunityMemberDTO> getMembers(String slug, Role roleFilter, Pageable pageable) {
        Community community = findBySlug(slug);
        return memberRepository.findByCommunityWithRoleFilter(community, roleFilter, pageable)
            .map(CommunityMemberDTO::from);
    }

    @Transactional(readOnly = true)
    public Page<CommunityMemberDTO> searchAllMembers(String query, Role roleFilter, Pageable pageable) {
        return memberRepository.searchGlobal(query, roleFilter, pageable).map(CommunityMemberDTO::from);
    }

    @Transactional(readOnly = true)
    public DashboardStatsDTO getDashboardStats() {
        long totalCommunities = communityRepository.countTotal();
        long totalMembers = communityRepository.countTotalMembers();
        double avg = totalCommunities > 0 ? (double) totalMembers / totalCommunities : 0;
        return new DashboardStatsDTO(totalCommunities, totalMembers, avg);
    }

    @Transactional(readOnly = true)
    public String exportMembersCsv(String slug) {
        Community community = findBySlug(slug);
        List<CommunityMember> members = memberRepository.findByCommunityId(community.getId());
        StringWriter sw = new StringWriter();
        PrintWriter pw = new PrintWriter(sw);
        pw.println("name,email,role,joined_at,community_name");
        for (CommunityMember m : members) {
            pw.printf("%s,%s,%s,%s,%s%n",
                m.getUser().getUsername(), m.getUser().getEmail(),
                m.getRole(), m.getJoinedAt(), community.getName());
        }
        return sw.toString();
    }

    Community findBySlug(String slug) {
        return communityRepository.findBySlug(slug)
            .orElseThrow(() -> new ResourceNotFoundException("Community", "slug", slug));
    }

    private User findUser(UUID userId) {
        return userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
    }

    private void requireRole(Community community, UUID userId, Role minimumRole) {
        CommunityMember membership = getMembership(community, userId);
        if (!membership.getRole().canEditCommunity() && minimumRole == Role.ADMIN) {
            throw new ForbiddenException("Insufficient permissions for this operation");
        }
        if (minimumRole == Role.OWNER && membership.getRole() != Role.OWNER) {
            throw new ForbiddenException("Only the community owner can perform this action");
        }
    }

    private CommunityMember getMembership(Community community, UUID userId) {
        return memberRepository.findByCommunityIdAndUserId(community.getId(), userId)
            .orElseThrow(() -> new ForbiddenException("You are not a member of this community"));
    }
}
