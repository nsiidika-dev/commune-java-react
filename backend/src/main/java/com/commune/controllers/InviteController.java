package com.commune.controllers;

import com.commune.dtos.CommunityMemberDTO;
import com.commune.dtos.InviteTokenDTO;
import com.commune.security.UserPrincipal;
import com.commune.services.InviteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequiredArgsConstructor
@Tag(name = "Invites")
public class InviteController {

    private final InviteService inviteService;

    @PostMapping("/api/v1/communities/{slug}/invites")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Generate a shareable invite link (ADMIN/OWNER only)")
    public Map<String, String> generateInvite(@PathVariable String slug,
                                               @AuthenticationPrincipal UserPrincipal principal) {
        String link = inviteService.generateInviteLink(slug, principal.getId());
        return Map.of("inviteUrl", link);
    }

    @GetMapping("/api/v1/communities/{slug}/invites")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "List active invites for a community (ADMIN/OWNER only)")
    public List<InviteTokenDTO> listInvites(@PathVariable String slug,
                                             @AuthenticationPrincipal UserPrincipal principal) {
        return inviteService.listActiveInvites(slug, principal.getId());
    }

    @DeleteMapping("/api/v1/communities/{slug}/invites/{tokenId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Revoke an invite (ADMIN/OWNER only)")
    public ResponseEntity<Void> revokeInvite(@PathVariable String slug,
                                              @PathVariable UUID tokenId,
                                              @AuthenticationPrincipal UserPrincipal principal) {
        inviteService.revokeInvite(slug, tokenId, principal.getId());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/api/v1/invites/{token}/preview")
    @Operation(summary = "Preview invite details (no auth required)")
    public InviteTokenDTO previewInvite(@PathVariable String token) {
        return inviteService.previewInvite(token);
    }

    @PostMapping("/api/v1/invites/{token}/accept")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Accept invite and join community")
    public CommunityMemberDTO acceptInvite(@PathVariable String token,
                                            @AuthenticationPrincipal UserPrincipal principal) {
        return inviteService.acceptInvite(token, principal.getId());
    }
}
