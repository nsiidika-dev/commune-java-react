package com.commune.services;

import com.commune.dtos.CommunityMemberDTO;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class EventService {

    private final SimpMessagingTemplate messagingTemplate;

    @Async
    public void broadcastMemberJoined(UUID communityId, CommunityMemberDTO member) {
        send("/topic/community/" + communityId, Map.of("event", "MEMBER_JOINED", "member", member));
    }

    @Async
    public void broadcastMemberLeft(UUID communityId, UUID userId) {
        send("/topic/community/" + communityId, Map.of("event", "MEMBER_LEFT", "userId", userId));
    }

    @Async
    public void broadcastRoleChanged(UUID communityId, CommunityMemberDTO member) {
        send("/topic/community/" + communityId, Map.of("event", "ROLE_CHANGED", "member", member));
        sendToUser(member.userId(), Map.of("event", "ROLE_CHANGED", "member", member));
    }

    @Async
    public void sendNotificationToUser(UUID userId, Object payload) {
        sendToUser(userId, payload);
    }

    private void send(String destination, Object payload) {
        try {
            messagingTemplate.convertAndSend(destination, payload);
        } catch (Exception ex) {
            log.warn("Failed to send WebSocket event to {}: {}", destination, ex.getMessage());
        }
    }

    private void sendToUser(UUID userId, Object payload) {
        try {
            messagingTemplate.convertAndSendToUser(userId.toString(), "/queue/notifications", payload);
        } catch (Exception ex) {
            log.warn("Failed to send WebSocket event to user {}: {}", userId, ex.getMessage());
        }
    }
}
