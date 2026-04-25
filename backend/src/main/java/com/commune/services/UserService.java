package com.commune.services;

import com.commune.config.CacheConfig;
import com.commune.dtos.UpdateProfileRequest;
import com.commune.dtos.UserDTO;
import com.commune.exception.ResourceNotFoundException;
import com.commune.models.User;
import com.commune.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    @Cacheable(value = CacheConfig.USER_PROFILE_CACHE, key = "#userId")
    @Transactional(readOnly = true)
    public UserDTO getProfile(UUID userId) {
        return UserDTO.from(findUser(userId));
    }

    @CacheEvict(value = CacheConfig.USER_PROFILE_CACHE, key = "#userId")
    @Transactional
    public UserDTO updateProfile(UUID userId, UpdateProfileRequest req) {
        User user = findUser(userId);
        if (req.bio() != null) user.setBio(req.bio());
        if (req.avatarUrl() != null) user.setAvatarUrl(req.avatarUrl());
        if (req.phone() != null) user.setPhone(req.phone());
        if (req.profilePhotoUrl() != null) user.setProfilePhotoUrl(req.profilePhotoUrl());
        return UserDTO.from(userRepository.save(user));
    }

    @Transactional(readOnly = true)
    public Page<UserDTO> searchUsers(String query, Pageable pageable) {
        return userRepository.searchByUsernameOrBio(query, pageable).map(UserDTO::from);
    }

    User findUser(UUID userId) {
        return userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
    }
}
