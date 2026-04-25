package com.commune.utils;

import com.commune.repositories.CommunityRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.text.Normalizer;
import java.util.regex.Pattern;

@Component
@RequiredArgsConstructor
public class SlugGenerator {

    private final CommunityRepository communityRepository;
    private static final Pattern NON_ALPHANUMERIC = Pattern.compile("[^a-z0-9-]");
    private static final Pattern MULTIPLE_DASHES = Pattern.compile("-{2,}");

    public String generateUniqueSlug(String name) {
        String base = toSlug(name);
        if (!communityRepository.existsBySlug(base)) {
            return base;
        }
        for (int i = 2; i <= 1000; i++) {
            String candidate = base + "-" + i;
            if (!communityRepository.existsBySlug(candidate)) {
                return candidate;
            }
        }
        return base + "-" + System.currentTimeMillis();
    }

    private String toSlug(String input) {
        String normalized = Normalizer.normalize(input, Normalizer.Form.NFD);
        String ascii = normalized.replaceAll("[^\\p{ASCII}]", "");
        String lower = ascii.toLowerCase().trim().replace(" ", "-");
        String clean = NON_ALPHANUMERIC.matcher(lower).replaceAll("");
        return MULTIPLE_DASHES.matcher(clean).replaceAll("-").replaceAll("^-|-$", "");
    }
}
