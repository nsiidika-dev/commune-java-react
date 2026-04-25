package com.commune.dtos;

import com.commune.models.CommunityMember;
import com.commune.models.Role;

import java.time.Instant;
import java.util.UUID;

public record CommunityMemberDTO(
    UUID id,
    UUID communityId,
    String communitySlug,
    UUID userId,
    String username,
    String avatarUrl,
    Role role,
    Instant joinedAt
) {
    public static CommunityMemberDTO from(CommunityMember cm) {
        return new CommunityMemberDTO(
            cm.getId(),
            cm.getCommunity().getId(),
            cm.getCommunity().getSlug(),
            cm.getUser().getId(),
            cm.getUser().getUsername(),
            cm.getUser().getAvatarUrl(),
            cm.getRole(),
            cm.getJoinedAt()
        );
    }
}
