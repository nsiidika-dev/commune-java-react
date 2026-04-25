package com.commune.dtos;

import com.commune.models.Notification;
import com.commune.models.NotificationType;

import java.time.Instant;
import java.util.UUID;

public record NotificationDTO(
    UUID id,
    NotificationType notificationType,
    UUID actorId,
    UUID targetCommunityId,
    String message,
    boolean read,
    Instant createdAt
) {
    public static NotificationDTO from(Notification n) {
        return new NotificationDTO(n.getId(), n.getNotificationType(), n.getActorId(),
            n.getTargetCommunityId(), n.getMessage(), n.isRead(), n.getCreatedAt());
    }
}
