import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const policySections = [
    {
        title: "Information We Collect",
        description: "We collect account details, content you submit, and limited technical information needed to run and secure the site.",
        items: [
            {
                label: "Account Information",
                points: ["Name", "Email address", "Program of study", "Year of study", "Password (stored in encrypted/hashed form)"],
            },
            {
                label: "User Content",
                points: ["Course reviews", "Ratings", "Comments", "Other content posted on the Site"],
            },
            {
                label: "Technical Information",
                points: ["IP address", "Browser type", "Device information", "Usage and analytics data", "Log data related to site performance and security"],
            },
        ],
    },
    {
        title: "How We Use Information",
        description: "Collected information is used to operate RavensRate, support reviews, and keep the platform reliable.",
        points: [
            "Create and manage user accounts",
            "Send account emails, such as email verification and password reset links",
            "Display course reviews and ratings",
            "Improve the Site and user experience",
            "Monitor site usage and performance",
            "Prevent spam, abuse, and unauthorized activity",
            "Respond to user inquiries",
        ],
    },
    {
        title: "Anonymous Reviews",
        description: "When you post a review anonymously, your name, program, and year are not shown to other users.",
        points: ["The review is still linked to your account in our database, so we can let you edit or delete it and respond to abuse or legal requests."],
    },
    {
        title: "Browser Storage",
        description: "We use your browser's local storage to keep the Site working.",
        points: [
            "Your sign-in token and basic account details, which are removed when you log out",
            "Your light or dark theme preference",
        ],
    },
    {
        title: "Analytics",
        description: "We use Vercel Analytics to understand how the Site is used and to improve performance.",
        points: [
            "Analytics data may be collected in aggregate form.",
            "This may include technical information such as page visits, browser type, and usage patterns.",
        ],
    },
    {
        title: "Bot Protection",
        description: "We use Cloudflare Turnstile on the sign-up and forgot password pages to check that visitors are not bots.",
        points: ["Turnstile collects technical information, such as your IP address and browser details, and sends it to Cloudflare."],
    },
    {
        title: "Sharing of Information",
        description: "We do not sell personal information.",
        points: [
            "With service providers necessary to operate the Site, including Render (backend hosting), Vercel (website hosting and analytics), Resend (sending email), and Cloudflare (blocking bots)",
            "When required by law",
            "To protect the security and integrity of the Site",
        ],
    },
    {
        title: "Where Information Is Stored",
        description: "Our service providers may store or process your information outside Canada, including in the United States.",
        points: ["Information stored in another country may be accessible to courts, law enforcement, and authorities there under that country's laws."],
    },
    {
        title: "Data Security",
        description: "We take reasonable measures to protect user information, but no method of storage or transmission is completely secure.",
    },
    {
        title: "Data Retention and Account Deletion",
        description: "We keep your account information and reviews until you delete them or your account.",
        points: [
            "You can delete your account at any time using the Delete Account button on your profile page, or by contacting us.",
            "Deleting your account also deletes your reviews, including anonymous ones.",
            "Copies may remain for a limited time in backups and server logs.",
            "If we remove a review for violating our Terms, we keep a private record of it, including the author's name and email and the reason, even if the account is later deleted.",
            "Some content may be retained where necessary for legal, security, or operational purposes.",
        ],
    },
    {
        title: "Accessing or Correcting Your Information",
        description: "You can ask for a copy of the personal information we hold about you, or ask us to correct it, by contacting us at the email below.",
    },
    {
        title: "Children's Privacy",
        description: "The Site is intended for university students and is not directed toward children under the age of 13.",
    },
    {
        title: "Changes to This Policy",
        description: "We may update this Privacy Policy from time to time. Continued use of the Site after changes are posted constitutes acceptance of the updated policy.",
    },
];

function PrivacyPolicy() {
    return (
        <div className="container mx-auto px-6 py-12 max-w-5xl">
            <div className="mb-8 flex flex-col gap-4 rounded-3xl border bg-gradient-to-br from-background via-background to-muted/40 p-8 shadow-sm md:p-10">
                <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                    <span className="rounded-full border bg-background px-3 py-1">RavensRate</span>
                    <span>Privacy Policy</span>
                    <span>Last updated: December 20, 2026</span>
                </div>
                <div className="space-y-4">
                    <h1 className="text-4xl font-bold tracking-tight md:text-5xl">Privacy Policy</h1>
                    <p className="max-w-3xl text-lg text-muted-foreground">
                        This Privacy Policy explains how RavensRate collects, uses, and protects information when you use our course review platform for Carleton University students.
                    </p>
                    <p className="max-w-3xl text-sm text-muted-foreground">
                        By creating an account or using the Site, you agree to this Privacy Policy.
                    </p>
                </div>
            </div>

            <div className="space-y-5">
                <Card>
                    <CardHeader>
                        <CardTitle>Introduction</CardTitle>
                        <CardDescription>
                            What we collect, why we collect it, and the choices you have.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm leading-6 text-muted-foreground">
                        <p>
                            RavensRate is built for Carleton University students to share and explore course feedback.
                        </p>
                        <p>
                            This page covers what we collect, how we use it, and how you can contact us about account deletion or privacy questions.
                        </p>
                    </CardContent>
                </Card>

                {policySections.map((section) => (
                    <Card key={section.title}>
                        <CardHeader>
                            <CardTitle>{section.title}</CardTitle>
                            {section.description && (
                                <CardDescription className="text-sm leading-6">
                                    {section.description}
                                </CardDescription>
                            )}
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm leading-6 text-muted-foreground">
                            {"items" in section && section.items ? (
                                section.items.map((item) => (
                                    <div key={item.label} className="rounded-2xl border bg-muted/30 p-4">
                                        <h3 className="font-semibold text-foreground">{item.label}</h3>
                                        <ul className="mt-3 list-disc space-y-1 pl-5">
                                            {item.points.map((point) => (
                                                <li key={point}>{point}</li>
                                            ))}
                                        </ul>
                                    </div>
                                ))
                            ) : (
                                <>
                                    {section.points && (
                                        <ul className="list-disc space-y-1 pl-5">
                                            {section.points.map((point) => (
                                                <li key={point}>{point}</li>
                                            ))}
                                        </ul>
                                    )}
                                </>
                            )}
                        </CardContent>
                    </Card>
                ))}

                <Card>
                    <CardHeader>
                        <CardTitle>Contact</CardTitle>
                        <CardDescription>
                            If you have questions regarding this Privacy Policy, contact us directly.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4 text-sm leading-6 text-muted-foreground">
                        <p>
                            Email: <a href="mailto:powergameruuu@gmail.com" className="text-primary underline underline-offset-4">powergameruuu@gmail.com</a>
                        </p>
                        <div>
                            <Link to="/" className="text-primary underline underline-offset-4">
                                Return to the homepage
                            </Link>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

export default PrivacyPolicy;