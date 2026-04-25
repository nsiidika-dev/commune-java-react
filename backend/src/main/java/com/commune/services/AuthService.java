package com.commune.services;

import com.commune.dtos.AuthResponse;
import com.commune.dtos.LoginRequest;
import com.commune.dtos.RegisterRequest;
import com.commune.dtos.UserDTO;
import com.commune.exception.DuplicateResourceException;
import com.commune.exception.ResourceNotFoundException;
import com.commune.models.RefreshToken;
import com.commune.models.User;
import com.commune.repositories.RefreshTokenRepository;
import com.commune.repositories.UserRepository;
import com.commune.security.JwtTokenProvider;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Arrays;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final JwtTokenProvider jwtTokenProvider;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;

    @Value("${app.jwt.refresh-token-expiry-ms}")
    private long refreshTokenExpiryMs;

    @Transactional
    public AuthResponse register(RegisterRequest req, HttpServletResponse response) {
        if (userRepository.existsByEmail(req.email())) {
            throw new DuplicateResourceException("Email already in use");
        }
        if (userRepository.existsByUsername(req.username())) {
            throw new DuplicateResourceException("Username already taken");
        }
        User user = User.builder()
            .email(req.email())
            .username(req.username())
            .passwordHash(passwordEncoder.encode(req.password()))
            .build();
        userRepository.save(user);
        return buildAuthResponse(user, response);
    }

    @Transactional
    public AuthResponse login(LoginRequest req, HttpServletResponse response) {
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(req.email(), req.password())
        );
        User user = userRepository.findByEmail(req.email())
            .orElseThrow(() -> new ResourceNotFoundException("User", "email", req.email()));
        return buildAuthResponse(user, response);
    }

    @Transactional
    public AuthResponse refresh(HttpServletRequest request, HttpServletResponse response) {
        String token = extractRefreshTokenCookie(request);
        RefreshToken stored = refreshTokenRepository.findByToken(token)
            .orElseThrow(() -> new IllegalArgumentException("Invalid refresh token"));

        if (stored.getExpiresAt().isBefore(Instant.now())) {
            refreshTokenRepository.delete(stored);
            throw new IllegalArgumentException("Refresh token expired");
        }

        // Rotate: delete old token, issue new one
        refreshTokenRepository.delete(stored);
        return buildAuthResponse(stored.getUser(), response);
    }

    @Transactional
    public void logout(HttpServletRequest request, HttpServletResponse response) {
        try {
            String token = extractRefreshTokenCookie(request);
            refreshTokenRepository.findByToken(token).ifPresent(refreshTokenRepository::delete);
        } catch (Exception ignored) {}
        clearRefreshCookie(response);
    }

    private AuthResponse buildAuthResponse(User user, HttpServletResponse response) {
        String accessToken = jwtTokenProvider.generateAccessToken(user.getId(), user.getEmail());
        String rawRefresh = UUID.randomUUID().toString();
        RefreshToken refreshToken = RefreshToken.builder()
            .user(user)
            .token(rawRefresh)
            .expiresAt(Instant.now().plusMillis(refreshTokenExpiryMs))
            .build();
        refreshTokenRepository.save(refreshToken);
        setRefreshCookie(response, rawRefresh);
        return new AuthResponse(accessToken, UserDTO.from(user));
    }

    private void setRefreshCookie(HttpServletResponse response, String token) {
        Cookie cookie = new Cookie("refreshToken", token);
        cookie.setHttpOnly(true);
        cookie.setSecure(false); // set true in production
        cookie.setPath("/api/v1/auth");
        cookie.setMaxAge((int) (refreshTokenExpiryMs / 1000));
        response.addCookie(cookie);
    }

    private void clearRefreshCookie(HttpServletResponse response) {
        Cookie cookie = new Cookie("refreshToken", "");
        cookie.setHttpOnly(true);
        cookie.setPath("/api/v1/auth");
        cookie.setMaxAge(0);
        response.addCookie(cookie);
    }

    private String extractRefreshTokenCookie(HttpServletRequest request) {
        if (request.getCookies() == null) throw new IllegalArgumentException("No refresh token cookie");
        return Arrays.stream(request.getCookies())
            .filter(c -> "refreshToken".equals(c.getName()))
            .findFirst()
            .map(Cookie::getValue)
            .orElseThrow(() -> new IllegalArgumentException("No refresh token cookie"));
    }
}
