package com.commune.services;

import com.commune.dtos.NotificationDTO;
import com.commune.exception.ResourceNotFoundException;
import com.commune.models.Notification;
import com.commune.models.NotificationType;
import com.commune.models.User;
import com.commune.repositories.NotificationRepository;
import com.commune.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    @Async
    @Transactional
    public void notify(User recipient, NotificationType type, UUID actorId, UUID communityId, String message) {
        notificationRepository.save(Notification.builder()
            .user(recipient)
            .notificationType(type)
            .actorId(actorId)
            .targetCommunityId(communityId)
            .message(message)
            .read(false)
            .build());
    }

    @Transactional(readOnly = true)
    public Page<NotificationDTO> getNotifications(UUID userId, Pageable pageable) {
        return notificationRepository.findByUserIdOrderByReadAscCreatedAtDesc(userId, pageable)
            .map(NotificationDTO::from);
    }

    @Transactional(readOnly = true)
    public long countUnread(UUID userId) {
        return notificationRepository.countByUserIdAndReadFalse(userId);
    }

    @Transactional
    public NotificationDTO markRead(UUID notificationId, UUID userId) {
        Notification n = notificationRepository.findById(notificationId)
            .orElseThrow(() -> new ResourceNotFoundException("Notification", "id", notificationId));
        if (!n.getUser().getId().equals(userId)) {
            throw new ResourceNotFoundException("Notification", "id", notificationId);
        }
        n.setRead(true);
        return NotificationDTO.from(notificationRepository.save(n));
    }

    @Transactional
    public int markAllRead(UUID userId) {
        return notificationRepository.markAllReadByUserId(userId);
    }
}
