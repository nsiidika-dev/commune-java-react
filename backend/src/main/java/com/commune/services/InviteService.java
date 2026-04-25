package com.commune.services;

import com.commune.dtos.CommunityMemberDTO;
import com.commune.dtos.InviteTokenDTO;
import com.commune.exception.DuplicateResourceException;
import com.commune.exception.ForbiddenException;
import com.commune.exception.ResourceNotFoundException;
import com.commune.models.*;
import com.commune.repositories.CommunityMemberRepository;
import com.commune.repositories.InviteTokenRepository;
import com.commune.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class InviteService {

    private final InviteTokenRepository inviteTokenRepository;
    private final CommunityMemberRepository memberRepository;
    private final UserRepository userRepository;
    private final CommunityService communityService;
    private final ActivityService activityService;
    private final NotificationService notificationService;

    @Value("${app.base-url}")
    private String baseUrl;

    private static final long INVITE_EXPIRY_HOURS = 72;

    @Transactional
    public String generateInviteLink(String slug, UUID creatorId) {
        Community community = communityService.findBySlug(slug);
        requireAdminRole(community, creatorId);
        User creator = findUser(creatorId);

        InviteToken token = InviteToken.builder()
            .community(community)
            .createdBy(creator)
            .token(UUID.randomUUID().toString())
            .expiresAt(Instant.now().plusSeconds(INVITE_EXPIRY_HOURS * 3600))
            .build();
        inviteTokenRepository.save(token);
        return baseUrl + "/invite/" + token.getToken();
    }

    @Transactional(readOnly = true)
    public InviteTokenDTO previewInvite(String token) {
        InviteToken invite = getValidInvite(token);
        return InviteTokenDTO.from(invite);
    }

    @Transactional
    public CommunityMemberDTO acceptInvite(String token, UUID userId) {
        InviteToken invite = getValidInvite(token);
        Community community = invite.getCommunity();
        User user = findUser(userId);

        if (memberRepository.existsByCommunityAndUser(community, user)) {
            throw new DuplicateResourceException("You are already a member of this community");
        }

        CommunityMember member = CommunityMember.builder()
            .community(community)
            .user(user)
            .role(Role.MEMBER)
            .build();
        memberRepository.save(member);

        invite.setUsedAt(Instant.now());
        invite.setUsedBy(userId);
        inviteTokenRepository.save(invite);

        activityService.log(community, user, ActionType.INVITE_ACCEPTED);
        return CommunityMemberDTO.from(member);
    }

    @Transactional(readOnly = true)
    public List<InviteTokenDTO> listActiveInvites(String slug, UUID actorId) {
        Community community = communityService.findBySlug(slug);
        requireAdminRole(community, actorId);
        return inviteTokenRepository.findActiveTokensByCommunityId(community.getId(), Instant.now())
            .stream().map(InviteTokenDTO::from).toList();
    }

    @Transactional
    public void revokeInvite(String slug, UUID tokenId, UUID actorId) {
        Community community = communityService.findBySlug(slug);
        requireAdminRole(community, actorId);
        InviteToken invite = inviteTokenRepository.findById(tokenId)
            .orElseThrow(() -> new ResourceNotFoundException("Invite token", "id", tokenId));
        if (!invite.getCommunity().getId().equals(community.getId())) {
            throw new ResourceNotFoundException("Invite token", "id", tokenId);
        }
        inviteTokenRepository.delete(invite);
    }

    private InviteToken getValidInvite(String token) {
        InviteToken invite = inviteTokenRepository.findByToken(token)
            .orElseThrow(() -> new ResourceNotFoundException("Invite token not found"));
        if (invite.isExpired()) throw new IllegalArgumentException("Invite link has expired");
        if (invite.isUsed()) throw new IllegalArgumentException("Invite link has already been used");
        return invite;
    }

    private void requireAdminRole(Community community, UUID userId) {
        memberRepository.findByCommunityIdAndUserId(community.getId(), userId)
            .filter(m -> m.getRole().canManageMembers())
            .orElseThrow(() -> new ForbiddenException("Only admins can manage invites"));
    }

    private User findUser(UUID userId) {
        return userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
    }
}
