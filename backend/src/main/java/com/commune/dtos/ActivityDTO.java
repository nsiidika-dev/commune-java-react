package com.commune.dtos;

import com.commune.models.ActionType;
import com.commune.models.Activity;

import java.time.Instant;
import java.util.UUID;

public record ActivityDTO(
    UUID id,
    UUID communityId,
    String communitySlug,
    UUID userId,
    String actorUsername,
    ActionType actionType,
    UUID targetUserId,
    Instant createdAt
) {
    public static ActivityDTO from(Activity a) {
        return new ActivityDTO(
            a.getId(),
            a.getCommunity().getId(),
            a.getCommunity().getSlug(),
            a.getUser().getId(),
            a.getUser().getUsername(),
            a.getActionType(),
            a.getTargetUserId(),
            a.getCreatedAt()
        );
    }
}
