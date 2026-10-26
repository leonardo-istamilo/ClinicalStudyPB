package br.edu.uepb.clinicalstudypb.security;

import br.edu.uepb.clinicalstudypb.user.User;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.Optional;

@Service
public class JwtService {

    @Value("${jwt.secret:minhaChaveSecretaSuperSeguraComPeloMenos256BitsParaOAlgorithmHS256!}")
    private String secretKey;

    @Value("${jwt.expiration-hours:24}")
    private long expirationHours;

    public record GeneratedToken(String token, Instant expiresAt) {}

    public GeneratedToken generate(User user) {
        Instant expiresAt = Instant.now().plus(Duration.ofHours(expirationHours));

        String token = Jwts.builder()
                .setSubject(user.getEmail())
                .claim("role", user.getRole().name())
                .setIssuedAt(Date.from(Instant.now()))
                .setExpiration(Date.from(expiresAt))
                .signWith(getSigningKey(), SignatureAlgorithm.HS256)
                .compact();

        return new GeneratedToken(token, expiresAt);
    }

    public String extractUsername(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(getSigningKey())
                .build()
                .parseClaimsJws(token)
                .getBody()
                .getSubject();
    }

    /** Retorna o e-mail (subject) se o token for válido e não estiver expirado; senão, vazio. */
    public Optional<String> validateAndGetSubject(String token) {
        try {
            return Optional.ofNullable(extractUsername(token));
        } catch (JwtException | IllegalArgumentException e) {
            return Optional.empty();
        }
    }

    private Key getSigningKey() {
        byte[] keyBytes = secretKey.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
    }
}