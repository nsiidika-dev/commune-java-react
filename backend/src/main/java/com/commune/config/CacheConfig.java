package com.commune.config;

import com.github.benmanes.caffeine.cache.Caffeine;
import org.springframework.cache.CacheManager;
import org.springframework.cache.caffeine.CaffeineCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.concurrent.TimeUnit;

@Configuration
public class CacheConfig {

    public static final String COMMUNITY_CACHE = "communities";
    public static final String COMMUNITY_MEMBERS_CACHE = "communityMembers";
    public static final String USER_PROFILE_CACHE = "userProfiles";

    @Bean
    public CacheManager cacheManager() {
        CaffeineCacheManager manager = new CaffeineCacheManager(
            COMMUNITY_CACHE, COMMUNITY_MEMBERS_CACHE, USER_PROFILE_CACHE
        );
        manager.setCaffeine(Caffeine.newBuilder()
            .maximumSize(1000)
            .expireAfterWrite(5, TimeUnit.MINUTES)
            .recordStats()
        );
        return manager;
    }
}
