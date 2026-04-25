package com.commune.dtos;

import com.commune.models.InviteToken;

import java.time.Instant;
import java.util.UUID;

public record InviteTokenDTO(
    UUID id,
    UUID communityId,
    String communityName,
    String communitySlug,
    String token,
    Instant expiresAt,
    boolean used,
    Instant createdAt
) {
    public static InviteTokenDTO from(InviteToken it) {
        return new InviteTokenDTO(
            it.getId(),
            it.getCommunity().getId(),
            it.getCommunity().getName(),
            it.getCommunity().getSlug(),
            it.getToken(),
            it.getExpiresAt(),
            it.isUsed(),
            it.getCreatedAt()
        );
    }
}
