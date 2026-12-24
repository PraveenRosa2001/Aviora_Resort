//using AvioraResort.Models.Entities;
//using AvioraResort.Models.Entities;

//namespace AvioraResort.Security;

//public interface IJwtTokenService
//{
//    (string Token, DateTime ExpiresAt) CreateToken(User user);
//    string GenerateResetToken();
//    string HashResetToken(string rawToken);
//}

namespace AvioraResort.Security;

// Retained for compatibility with the existing password reset service.
public interface IJwtTokenService
{
    string GenerateResetToken();
    string HashResetToken(string rawToken);
}