package com.commune.controllers;

import com.commune.dtos.*;
import com.commune.models.Role;
import com.commune.security.UserPrincipal;
import com.commune.services.CommunityService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/communities")
@RequiredArgsConstructor
@Tag(name = "Communities")
public class CommunityController {

    private final CommunityService communityService;

    @GetMapping
    @Operation(summary = "List communities with optional search and category filter")
    public Page<CommunityDTO> list(@RequestParam(required = false) String query,
                                   @RequestParam(required = false) String category,
                                   Pageable pageable) {
        return communityService.listCommunities(query, category, pageable);
    }

    @GetMapping("/dashboard")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Get aggregate community stats")
    public DashboardStatsDTO dashboard() {
        return communityService.getDashboardStats();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Create a new community")
    public CommunityDTO create(@AuthenticationPrincipal UserPrincipal principal,
                               @Valid @RequestBody CreateCommunityRequest req) {
        return communityService.createCommunity(req, principal.getId());
    }

    @GetMapping("/{slug}")
    @Operation(summary = "Get community by slug")
    public CommunityDTO get(@PathVariable String slug) {
        return communityService.getCommunity(slug);
    }

    @PutMapping("/{slug}")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Update community (ADMIN/OWNER only)")
    public CommunityDTO update(@PathVariable String slug,
                               @AuthenticationPrincipal UserPrincipal principal,
                               @Valid @RequestBody UpdateCommunityRequest req) {
        return communityService.updateCommunity(slug, req, principal.getId());
    }

    @DeleteMapping("/{slug}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Delete community (OWNER only)")
    public ResponseEntity<Void> delete(@PathVariable String slug,
                                       @AuthenticationPrincipal UserPrincipal principal) {
        communityService.deleteCommunity(slug, principal.getId());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{slug}/members")
    @Operation(summary = "List community members with optional role filter")
    public Page<CommunityMemberDTO> getMembers(@PathVariable String slug,
                                               @RequestParam(required = false) Role role,
                                               Pageable pageable) {
        return communityService.getMembers(slug, role, pageable);
    }

    @PostMapping("/{slug}/members")
    @ResponseStatus(HttpStatus.CREATED)
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Add member to community (ADMIN/OWNER only)")
    public CommunityMemberDTO addMember(@PathVariable String slug,
                                        @AuthenticationPrincipal UserPrincipal principal,
                                        @Valid @RequestBody AddMemberRequest req) {
        return communityService.addMember(slug, req, principal.getId());
    }

    @DeleteMapping("/{slug}/members/{userId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Remove member from community")
    public ResponseEntity<Void> removeMember(@PathVariable String slug,
                                              @PathVariable UUID userId,
                                              @AuthenticationPrincipal UserPrincipal principal) {
        communityService.removeMember(slug, userId, principal.getId());
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{slug}/members/{userId}")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Change member role (ADMIN/OWNER only)")
    public CommunityMemberDTO changeRole(@PathVariable String slug,
                                         @PathVariable UUID userId,
                                         @AuthenticationPrincipal UserPrincipal principal,
                                         @Valid @RequestBody ChangeRoleRequest req) {
        return communityService.changeRole(slug, userId, req, principal.getId());
    }

    @GetMapping("/{slug}/members/export")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Export members as CSV (ADMIN/OWNER only)")
    public ResponseEntity<String> exportCsv(@PathVariable String slug) {
        String csv = communityService.exportMembersCsv(slug);
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"members-" + slug + ".csv\"")
            .contentType(MediaType.parseMediaType("text/csv"))
            .body(csv);
    }

    @GetMapping("/search/members")
    @Operation(summary = "Search all members globally")
    public Page<CommunityMemberDTO> searchMembers(@RequestParam(required = false) String query,
                                                   @RequestParam(required = false) Role role,
                                                   Pageable pageable) {
        return communityService.searchAllMembers(query, role, pageable);
    }
}
