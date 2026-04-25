package com.commune.services;

import com.commune.dtos.CreateCommunityRequest;
import com.commune.dtos.CommunityDTO;
import com.commune.exception.DuplicateResourceException;
import com.commune.models.*;
import com.commune.repositories.*;
import com.commune.utils.SlugGenerator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class CommunityServiceTest {

    @Mock CommunityRepository communityRepository;
    @Mock CommunityMemberRepository memberRepository;
    @Mock UserRepository userRepository;
    @Mock SlugGenerator slugGenerator;
    @Mock ActivityService activityService;
    @Mock NotificationService notificationService;
    @Mock EventService eventService;

    @InjectMocks CommunityService communityService;

    private User creator;
    private UUID creatorId;

    @BeforeEach
    void setUp() {
        creatorId = UUID.randomUUID();
        creator = User.builder()
            .email("test@example.com")
            .username("testuser")
            .passwordHash("hash")
            .build();
    }

    @Test
    void createCommunity_savesWithOwnerMembership() {
        when(userRepository.findById(creatorId)).thenReturn(Optional.of(creator));
        when(slugGenerator.generateUniqueSlug("Test Community")).thenReturn("test-community");
        Community saved = Community.builder().name("Test Community").slug("test-community").createdBy(creatorId).build();
        when(communityRepository.save(any())).thenReturn(saved);
        when(memberRepository.save(any())).thenReturn(CommunityMember.builder().community(saved).user(creator).role(Role.OWNER).build());

        CommunityDTO result = communityService.createCommunity(
            new CreateCommunityRequest("Test Community", "desc", "tech", null, null, null),
            creatorId
        );

        assertThat(result.name()).isEqualTo("Test Community");
        assertThat(result.slug()).isEqualTo("test-community");
        verify(memberRepository).save(argThat(m -> m.getRole() == Role.OWNER));
    }

    @Test
    void addMember_throwsWhenAlreadyMember() {
        Community community = Community.builder().name("C").slug("c").createdBy(creatorId).build();
        User target = User.builder().email("other@test.com").username("other").passwordHash("h").build();
        when(communityRepository.findBySlug("c")).thenReturn(Optional.of(community));
        when(userRepository.findById(creatorId)).thenReturn(Optional.of(creator));
        when(memberRepository.findByCommunityIdAndUserId(any(), eq(creatorId)))
            .thenReturn(Optional.of(CommunityMember.builder().community(community).user(creator).role(Role.ADMIN).build()));
        when(userRepository.findById(target.getId())).thenReturn(Optional.of(target));
        when(memberRepository.existsByCommunityAndUser(community, target)).thenReturn(true);

        assertThatThrownBy(() -> communityService.addMember("c",
            new com.commune.dtos.AddMemberRequest(target.getId(), Role.MEMBER), creatorId))
            .isInstanceOf(DuplicateResourceException.class);
    }
}
