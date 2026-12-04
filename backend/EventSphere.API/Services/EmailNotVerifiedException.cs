namespace EventSphere.API.Services;

public sealed class EmailNotVerifiedException : Exception
{
    public EmailNotVerifiedException() : base("Please verify your email address before logging in.") { }
}
