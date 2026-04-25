package com.commune.dtos;

import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(
    @Size(max = 500) String bio,
    @Size(max = 500) String avatarUrl,
    @Size(max = 30) String phone,
    @Size(max = 500) String profilePhotoUrl
) {}
