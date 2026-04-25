package com.commune.services;

import com.commune.dtos.ActivityDTO;
import com.commune.models.ActionType;
import com.commune.models.Activity;
import com.commune.models.Community;
import com.commune.models.User;
import com.commune.repositories.ActivityRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ActivityService {

    private final ActivityRepository activityRepository;

    @Async
    @Transactional
    public void log(Community community, User actor, ActionType actionType) {
        log(community, actor, actionType, null);
    }

    @Async
    @Transactional
    public void log(Community community, User actor, ActionType actionType, UUID targetUserId) {
        activityRepository.save(Activity.builder()
            .community(community)
            .user(actor)
            .actionType(actionType)
            .targetUserId(targetUserId)
            .build());
    }

    @Transactional(readOnly = true)
    public Page<ActivityDTO> getCommunityActivity(UUID communityId, Pageable pageable) {
        return activityRepository.findByCommunityIdOrderByCreatedAtDesc(communityId, pageable)
            .map(ActivityDTO::from);
    }

    @Transactional(readOnly = true)
    public Page<ActivityDTO> getUserActivity(UUID userId, Pageable pageable) {
        return activityRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable)
            .map(ActivityDTO::from);
    }
}
