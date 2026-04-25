package com.commune.dtos;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateCommunityRequest(
    @NotBlank @Size(min = 3, max = 200) String name,
    @Size(max = 2000) String description,
    @Size(max = 100) String category,
    @Size(max = 500) String avatarUrl,
    @Size(max = 20) String colorAccent,
    @Size(max = 10) String emoji
) {}
