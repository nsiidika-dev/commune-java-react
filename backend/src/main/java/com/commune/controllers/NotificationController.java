package com.commune.controllers;

import com.commune.dtos.NotificationDTO;
import com.commune.security.UserPrincipal;
import com.commune.services.NotificationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/notifications")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Notifications")
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping
    @Operation(summary = "Get notifications for current user (unread first)")
    public Page<NotificationDTO> list(@AuthenticationPrincipal UserPrincipal principal, Pageable pageable) {
        return notificationService.getNotifications(principal.getId(), pageable);
    }

    @GetMapping("/unread-count")
    @Operation(summary = "Get unread notification count")
    public Map<String, Long> unreadCount(@AuthenticationPrincipal UserPrincipal principal) {
        return Map.of("count", notificationService.countUnread(principal.getId()));
    }

    @PutMapping("/{id}/read")
    @Operation(summary = "Mark a notification as read")
    public NotificationDTO markRead(@PathVariable UUID id,
                                    @AuthenticationPrincipal UserPrincipal principal) {
        return notificationService.markRead(id, principal.getId());
    }

    @PostMapping("/read-all")
    @Operation(summary = "Mark all notifications as read")
    public ResponseEntity<Map<String, Integer>> markAllRead(@AuthenticationPrincipal UserPrincipal principal) {
        int updated = notificationService.markAllRead(principal.getId());
        return ResponseEntity.ok(Map.of("updated", updated));
    }
}
