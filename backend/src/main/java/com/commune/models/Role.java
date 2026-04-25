package com.commune.models;

public enum Role {
    MEMBER, MODERATOR, ADMIN, OWNER;

    public boolean canManageMembers() {
        return this == ADMIN || this == OWNER;
    }

    public boolean canEditCommunity() {
        return this == ADMIN || this == OWNER;
    }

    public boolean canDeleteCommunity() {
        return this == OWNER;
    }

    public boolean canChangeRoleTo(Role target) {
        if (this == OWNER) return target != OWNER;
        if (this == ADMIN) return target == MEMBER || target == MODERATOR;
        return false;
    }
}
