package com.commune.controllers;

import com.commune.dtos.UpdateProfileRequest;
import com.commune.dtos.UserDTO;
import com.commune.security.UserPrincipal;
import com.commune.services.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Users")
public class UserController {

    private final UserService userService;

    @GetMapping("/{userId}")
    @Operation(summary = "Get public user profile")
    public UserDTO getProfile(@PathVariable UUID userId) {
        return userService.getProfile(userId);
    }

    @PutMapping("/profile")
    @Operation(summary = "Update own profile")
    public UserDTO updateProfile(@AuthenticationPrincipal UserPrincipal principal,
                                 @Valid @RequestBody UpdateProfileRequest req) {
        return userService.updateProfile(principal.getId(), req);
    }

    @GetMapping("/search")
    @Operation(summary = "Search users by username or bio")
    public Page<UserDTO> searchUsers(@RequestParam(required = false) String query, Pageable pageable) {
        return userService.searchUsers(query != null ? query : "", pageable);
    }
}
