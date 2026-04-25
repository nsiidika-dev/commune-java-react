package com.commune.controllers;

import com.commune.dtos.ActivityDTO;
import com.commune.security.UserPrincipal;
import com.commune.services.ActivityService;
import com.commune.services.CommunityService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Activity")
public class ActivityController {

    private final ActivityService activityService;
    private final CommunityService communityService;

    @GetMapping("/api/v1/communities/{slug}/activity")
    @Operation(summary = "Get activity feed for a community")
    public Page<ActivityDTO> communityActivity(@PathVariable String slug, Pageable pageable) {
        return activityService.getCommunityActivity(
            communityService.getCommunity(slug).id(), pageable);
    }

    @GetMapping("/api/v1/activity/user")
    @Operation(summary = "Get current user's activity across all communities")
    public Page<ActivityDTO> userActivity(@AuthenticationPrincipal UserPrincipal principal,
                                          Pageable pageable) {
        return activityService.getUserActivity(principal.getId(), pageable);
    }
}
