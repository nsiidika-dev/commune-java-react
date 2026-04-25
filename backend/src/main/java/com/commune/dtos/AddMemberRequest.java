package com.commune.dtos;

import com.commune.models.Role;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record AddMemberRequest(
    @NotNull UUID userId,
    Role role
) {}
