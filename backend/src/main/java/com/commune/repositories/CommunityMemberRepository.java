package com.commune.repositories;

import com.commune.models.Community;
import com.commune.models.CommunityMember;
import com.commune.models.Role;
import com.commune.models.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CommunityMemberRepository extends JpaRepository<CommunityMember, UUID> {

    Optional<CommunityMember> findByCommunityAndUser(Community community, User user);

    Optional<CommunityMember> findByCommunityIdAndUserId(UUID communityId, UUID userId);

    boolean existsByCommunityAndUser(Community community, User user);

    Page<CommunityMember> findByCommunityOrderByJoinedAtDesc(Community community, Pageable pageable);

    Page<CommunityMember> findByUserOrderByJoinedAtDesc(User user, Pageable pageable);

    long countByCommunity(Community community);

    @Query("SELECT cm FROM CommunityMember cm JOIN FETCH cm.user u WHERE cm.community = :community AND (:role IS NULL OR cm.role = :role)")
    Page<CommunityMember> findByCommunityWithRoleFilter(@Param("community") Community community, @Param("role") Role role, Pageable pageable);

    @Query("SELECT cm FROM CommunityMember cm JOIN FETCH cm.community JOIN FETCH cm.user WHERE (:query IS NULL OR LOWER(cm.user.username) LIKE LOWER(CONCAT('%', :query, '%'))) AND (:role IS NULL OR cm.role = :role)")
    Page<CommunityMember> searchGlobal(@Param("query") String query, @Param("role") Role role, Pageable pageable);

    List<CommunityMember> findByCommunityId(UUID communityId);
}
