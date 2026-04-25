package com.commune.dtos;

import com.commune.models.User;

import java.time.Instant;
import java.util.UUID;

public record UserDTO(
    UUID id,
    String email,
    String username,
    String avatarUrl,
    String bio,
    String phone,
    String profilePhotoUrl,
    Instant createdAt
) {
    public static UserDTO from(User u) {
        return new UserDTO(u.getId(), u.getEmail(), u.getUsername(), u.getAvatarUrl(),
            u.getBio(), u.getPhone(), u.getProfilePhotoUrl(), u.getCreatedAt());
    }
}
