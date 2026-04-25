package com.commune.repositories;

import com.commune.models.Community;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface CommunityRepository extends JpaRepository<Community, UUID> {

    Optional<Community> findBySlug(String slug);

    boolean existsBySlug(String slug);

    Page<Community> findByCategoryOrderByCreatedAtDesc(String category, Pageable pageable);

    Page<Community> findByCreatedBy(UUID createdBy, Pageable pageable);

    @Query("SELECT c FROM Community c WHERE LOWER(c.name) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(c.description) LIKE LOWER(CONCAT('%', :query, '%'))")
    Page<Community> searchByNameOrDescription(@Param("query") String query, Pageable pageable);

    @Query("SELECT c FROM Community c WHERE (:category IS NULL OR c.category = :category) AND (:query IS NULL OR LOWER(c.name) LIKE LOWER(CONCAT('%', :query, '%')))")
    Page<Community> findWithFilters(@Param("category") String category, @Param("query") String query, Pageable pageable);

    @Query("SELECT COUNT(c) FROM Community c")
    long countTotal();

    @Query("SELECT COUNT(cm) FROM CommunityMember cm")
    long countTotalMembers();
}
