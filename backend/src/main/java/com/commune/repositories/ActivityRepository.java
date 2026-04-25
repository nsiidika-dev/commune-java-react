package com.commune.repositories;

import com.commune.models.Activity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface ActivityRepository extends JpaRepository<Activity, UUID> {

    Page<Activity> findByCommunityIdOrderByCreatedAtDesc(UUID communityId, Pageable pageable);

    Page<Activity> findByUserIdOrderByCreatedAtDesc(UUID userId, Pageable pageable);
}
