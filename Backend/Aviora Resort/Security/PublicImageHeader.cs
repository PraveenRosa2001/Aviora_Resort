namespace AvioraResort.Security;

// An additional format check for public resort images. Does not replace secure decoding.
internal static class PublicImageHeader
{
    internal static async Task<bool> MatchesAsync(IFormFile file, string extension)
    {
        if (file.Length < 16) return false;
        await using var source = file.OpenReadStream();
        var header = new byte[(int)Math.Min(file.Length, 256)];
        await source.ReadExactlyAsync(header.AsMemory());
        return Match(header, file.ContentType.ToLowerInvariant(), extension);
    }

    private static bool Match(ReadOnlySpan<byte> data, string mime, string extension)
    {
        switch (extension)
        {
            case ".jpg":
            case ".jpeg":
                return mime == "image/jpeg" && data[0] == 0xff && data[1] == 0xd8 && data[2] == 0xff;
            case ".png":
                return mime == "image/png" && data.StartsWith(new byte[] { 137, 80, 78, 71, 13, 10, 26, 10 })
                    && data.Slice(12, 4).SequenceEqual("IHDR"u8);
            case ".webp":
                return mime == "image/webp" && data.StartsWith("RIFF"u8)
                    && data.Slice(8, 4).SequenceEqual("WEBP"u8)
                    && (data.Slice(12, 4).SequenceEqual("VP8 "u8) || data.Slice(12, 4).SequenceEqual("VP8L"u8)
                        || data.Slice(12, 4).SequenceEqual("VP8X"u8));
            case ".avif":
                if (mime != "image/avif" || !data.Slice(4, 4).SequenceEqual("ftyp"u8)) return false;
                var end = Math.Min(data.Length, System.Buffers.Binary.BinaryPrimitives.ReadInt32BigEndian(data));
                for (int i = 8; i + 4 <= end; i += 4)
                {
                    if (i == 12) continue;
                    var brand = data.Slice(i, 4);
                    if (brand.SequenceEqual("avif"u8) || brand.SequenceEqual("avis"u8)) return true;
                }
                return false;
            default:
                return false;
        }
    }
}