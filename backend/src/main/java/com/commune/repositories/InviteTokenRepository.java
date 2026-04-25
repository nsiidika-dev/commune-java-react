package com.commune.repositories;

import com.commune.models.InviteToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface InviteTokenRepository extends JpaRepository<InviteToken, UUID> {

    Optional<InviteToken> findByToken(String token);

    @Query("SELECT it FROM InviteToken it WHERE it.community.id = :communityId AND it.usedAt IS NULL AND it.expiresAt > :now")
    List<InviteToken> findActiveTokensByCommunityId(@Param("communityId") UUID communityId, @Param("now") Instant now);
}
