package com.commune.dtos;

import com.commune.models.Community;

import java.time.Instant;
import java.util.UUID;

public record CommunityDTO(
    UUID id,
    String name,
    String slug,
    String description,
    String avatarUrl,
    String colorAccent,
    String emoji,
    String category,
    UUID createdBy,
    long memberCount,
    Instant createdAt
) {
    public static CommunityDTO from(Community c, long memberCount) {
        return new CommunityDTO(c.getId(), c.getName(), c.getSlug(), c.getDescription(),
            c.getAvatarUrl(), c.getColorAccent(), c.getEmoji(), c.getCategory(),
            c.getCreatedBy(), memberCount, c.getCreatedAt());
    }
}
