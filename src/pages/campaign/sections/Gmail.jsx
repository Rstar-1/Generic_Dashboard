import React, { useCallback } from "react";
import Fields from "../../../components/forms/Fields";
import CampaignLayout from "../../../components/layout/sections/CampaignLayout";

const GMAIL_TEMPLATES = [
    {
        id: "promotion",
        name: "Promotion",
        tag: "20% OFF",
        icon: "🎉",
        description: "Special offer email with visual banner & Shop now CTA",
        data: {
            templateType: "promotion",
            campaignName: "Festive Gmail Offer - 20% OFF",
            fromEmail: "offers@yourbrand.in",
            subject: "Aarav, enjoy 20% OFF – limited time only",
            previewText: "Enjoy 20% OFF on select items at Company. Valid till 30 Nov 2026.",
            body: "Enjoy 20% OFF on select items at Company.\nThis limited-time offer is valid until 30 Nov 2026.",
            bannerIncluded: true,
            bannerImageUrl: "",
            buttonLabel: "Shop now",
            buttonUrl: "https://yourbrand.in/shop",
            footer: "You received this because you opted in. Unsubscribe",
        },
    },
    {
        id: "otp",
        name: "OTP Code",
        tag: "546372",
        icon: "🔐",
        description: "Security verification code with high-contrast digits",
        data: {
            templateType: "otp",
            campaignName: "Security Verification Code",
            fromEmail: "no-reply@yourbrand.in",
            subject: "546372 is your verification code",
            previewText: "For your security, do not share this code.",
            otpCode: "546372",
            securityNote: "For your security, do not share this code. It expires in 10 minutes.",
            body: "546372 is your verification code.\nFor your security, do not share this code. It expires in 10 minutes.",
            bannerIncluded: false,
            bannerImageUrl: "",
            buttonLabel: "",
            buttonUrl: "",
            footer: "If you did not request this, ignore this email.",
        },
    },
    {
        id: "welcome",
        name: "Welcome",
        tag: "10% OFF",
        icon: "👋",
        description: "Customer onboarding with welcome discount code",
        data: {
            templateType: "welcome",
            campaignName: "Welcome onboarding - November",
            fromEmail: "welcome@yourbrand.in",
            subject: "Welcome to Company 🎉 Your 10% off is inside",
            previewText: "Thanks for joining us! Enjoy 10% off your first order.",
            body: "Hi Aarav, thanks for joining us!\nEnjoy 10% off your first order with code WELCOME10.",
            bannerIncluded: false,
            bannerImageUrl: "",
            buttonLabel: "Shop now",
            buttonUrl: "https://yourbrand.in/welcome",
            footer: "You received this because you opted in. Unsubscribe",
        },
    },
];

const GmailCampaign = () => {
    const renderCommonFields = useCallback(({ formData, onChangeField }) => (
        <>
            <div className="grid grid-cols-2 gap-10">
                <Fields
                    type="input"
                    label="Sender email address"
                    value={formData.fromEmail || "offers@yourbrand.in"}
                    onChange={(val) => onChangeField("fromEmail", val)}
                    placeholder="offers@yourbrand.in"
                />
                <Fields
                    type="input"
                    label="Subject line"
                    value={formData.subject || ""}
                    onChange={(val) => onChangeField("subject", val)}
                    placeholder="Aarav, enjoy 20% OFF – limited time only"
                />
            </div>
            <Fields
                type="input"
                label="Inbox Preview Text (Preheader snippet)"
                value={formData.previewText || ""}
                onChange={(val) => onChangeField("previewText", val)}
                placeholder="Enjoy 20% OFF on select items at Company. Valid till 30 Nov 2026."
            />
        </>
    ), []);

    const renderTemplateFields = useCallback(({ templateType, formData, onChangeField }) => {
        const isBannerActive =
            formData.bannerIncluded !== undefined ? Boolean(formData.bannerIncluded) : templateType === "promotion";

        return (
            <div className="p-12 rounded-10 bg-white" style={{ border: "1px solid #e2e8f0" }}>
                {templateType === "promotion" && (
                    <>
                        <div className="flex items-center gap-6 mb-10 text-primary">
                            <span style={{ fontSize: "16px" }}>🎉</span>
                            <h6 className="mid-text font-500 text-dark">Promotion Template Settings</h6>
                        </div>
                        <div className="grid-cols-1 gap-10">
                            <div
                                onClick={() => onChangeField("bannerIncluded", !isBannerActive)}
                                className="p-10 rounded-8 flex items-center justify-between cursor-pointer transition-all"
                                style={{
                                    backgroundColor: isBannerActive ? "#f0fdf4" : "#f8fafc",
                                    border: isBannerActive ? "1px solid #bbf7d0" : "1px solid #e2e8f0",
                                }}
                            >
                                <div className="flex items-center gap-8">
                                    <span style={{ fontSize: "20px" }}>🎁</span>
                                    <div>
                                        <p className="small-text font-700 text-dark">Special Offer Banner Included</p>
                                        <p className="mini-text text-gray" style={{ fontSize: "11px" }}>
                                            {isBannerActive
                                                ? "Rendered with 3D Gift Box, Shopping Bags & 'SPECIAL OFFER' Tag"
                                                : "Banner disabled - email will render pure text & CTA button"}
                                        </p>
                                    </div>
                                </div>
                                <span
                                    className={`mini-text font-700 px-8 py-3 rounded-4 ${isBannerActive ? "text-success bg-white" : "text-gray"}`}
                                    style={{ border: isBannerActive ? "1px solid #86efac" : "none" }}
                                >
                                    {isBannerActive ? "Active ✓" : "Off"}
                                </span>
                            </div>

                            {isBannerActive && (
                                <Fields
                                    type="input"
                                    label="Custom Banner Image URL (Optional)"
                                    value={formData.bannerImageUrl || ""}
                                    onChange={(val) => onChangeField("bannerImageUrl", val)}
                                    placeholder="https://yourbrand.in/banner.png (Leave blank for default 3D gradient)"
                                />
                            )}

                            <Fields
                                type="textarea"
                                label="Offer Message Body"
                                value={formData.body !== undefined ? formData.body : "Enjoy 20% OFF on select items at Company.\nThis limited-time offer is valid until 30 Nov 2026."}
                                onChange={(val) => onChangeField("body", val)}
                                style={{ minHeight: "90px", width: "96%" }}
                            />

                            <div className="grid grid-cols-2 gap-10">
                                <Fields
                                    type="input"
                                    label="CTA Button Label"
                                    value={formData.buttonLabel || "Shop now"}
                                    onChange={(val) => onChangeField("buttonLabel", val)}
                                    placeholder="Shop now"
                                />
                                <Fields
                                    type="input"
                                    label="CTA Button Link URL"
                                    value={formData.buttonUrl || "https://yourbrand.in/shop"}
                                    onChange={(val) => onChangeField("buttonUrl", val)}
                                    placeholder="https://yourbrand.in/shop"
                                />
                            </div>

                            <Fields
                                type="input"
                                label="Footer Disclaimer"
                                value={formData.footer !== undefined ? formData.footer : "You received this because you opted in. Unsubscribe"}
                                onChange={(val) => onChangeField("footer", val)}
                                placeholder="You received this because you opted in. Unsubscribe"
                            />
                        </div>
                    </>
                )}

                {templateType === "otp" && (
                    <>
                        <div className="flex items-center gap-6 mb-10 text-primary">
                            <span style={{ fontSize: "16px" }}>🔐</span>
                            <h6 className="small-text font-700 text-dark">OTP Verification Settings</h6>
                        </div>
                        <div className="grid-cols-1 gap-10">
                            <div className="grid grid-cols-2 gap-10">
                                <Fields
                                    type="input"
                                    label="Sample OTP Code"
                                    value={formData.otpCode || "546372"}
                                    onChange={(val) => {
                                        onChangeField("otpCode", val);
                                        onChangeField("subject", `${val} is your verification code`);
                                    }}
                                    placeholder="546372"
                                />
                                <Fields
                                    type="input"
                                    label="Inbox Preview Text"
                                    value={formData.previewText || "For your security, do not share this code."}
                                    onChange={(val) => onChangeField("previewText", val)}
                                    placeholder="For your security, do not share this code."
                                />
                            </div>
                            <Fields
                                type="textarea"
                                label="Security Warning Note / Message Body"
                                value={formData.securityNote || formData.body || "For your security, do not share this code. It expires in 10 minutes."}
                                onChange={(val) => {
                                    onChangeField("securityNote", val);
                                    onChangeField("body", val);
                                }}
                                style={{ minHeight: "80px", width: "96%" }}
                            />
                            <Fields
                                type="input"
                                label="Footer Disclaimer"
                                value={formData.footer !== undefined ? formData.footer : "If you did not request this, ignore this email."}
                                onChange={(val) => onChangeField("footer", val)}
                                placeholder="If you did not request this, ignore this email."
                            />
                        </div>
                    </>
                )}

                {templateType === "welcome" && (
                    <>
                        <div className="flex items-center gap-6 mb-10 text-primary">
                            <span style={{ fontSize: "16px" }}>👋</span>
                            <h6 className="small-text font-700 text-dark">Welcome Offer Settings</h6>
                        </div>
                        <div className="grid-cols-1 gap-10">
                            <Fields
                                type="textarea"
                                label="Welcome Message Body"
                                value={formData.body !== undefined ? formData.body : "Hi Aarav, thanks for joining us!\nEnjoy 10% off your first order with code WELCOME10."}
                                onChange={(val) => onChangeField("body", val)}
                                style={{ minHeight: "90px", width: "96%" }}
                            />
                            <div className="grid grid-cols-2 gap-10">
                                <Fields
                                    type="input"
                                    label="CTA Button Label"
                                    value={formData.buttonLabel || "Shop now"}
                                    onChange={(val) => onChangeField("buttonLabel", val)}
                                    placeholder="Shop now"
                                />
                                <Fields
                                    type="input"
                                    label="CTA Button Link URL"
                                    value={formData.buttonUrl || "https://yourbrand.in/welcome"}
                                    onChange={(val) => onChangeField("buttonUrl", val)}
                                    placeholder="https://yourbrand.in/welcome"
                                />
                            </div>
                            <Fields
                                type="input"
                                label="Footer Disclaimer"
                                value={formData.footer !== undefined ? formData.footer : "You received this because you opted in. Unsubscribe"}
                                onChange={(val) => onChangeField("footer", val)}
                                placeholder="You received this because you opted in. Unsubscribe"
                            />
                        </div>
                    </>
                )}
            </div>
        );
    }, []);

    return (
        <CampaignLayout
            channel="gmail"
            title="✉️ Gmail Campaign"
            headerBadge="✓ Nodemailer SMTP"
            subtitle="Choose from pre-approved responsive email templates dispatched strictly via Nodemailer"
            previewTabLabel="✉️ Preview"
            templateSectionLabel="Select Email Template"
            templates={GMAIL_TEMPLATES}
            initialTemplateId="promotion"
            accentColor="#0d9488"
            accentBg="#f0fdfa"
            previewBanner={
                <div className="mb-10 px-12 py-6 rounded-8 flex items-center gap-8" style={{ backgroundColor: "#ecfdf5", border: "1px solid #a7f3d0" }}>
                    <span style={{ fontSize: "14px" }}>✉️</span>
                    <span className="mini-text font-600 text-success">
                        Nodemailer Responsive HTML Email Preview (matches buildCampaignHtml)
                    </span>
                </div>
            }
            footerSubtext="Engine: Nodemailer SMTP"
            renderCommonFields={renderCommonFields}
            renderTemplateFields={renderTemplateFields}
        />
    );
};

export default React.memo(GmailCampaign);
