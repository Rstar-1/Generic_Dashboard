import React, { useCallback } from "react";
import Fields from "../../../components/forms/Fields";
import CampaignLayout from "../../../components/layout/sections/CampaignLayout";

const SMS_TEMPLATES = [
    {
        id: "promotion",
        name: "Promotion",
        tag: "20% OFF",
        icon: "🎉",
        description: "Special offer discount with trackable short link",
        data: {
            templateType: "promotion",
            campaignName: "Festive SMS Promotion - 20% OFF",
            body: "Hi Aarav, enjoy 20% OFF on select items at Company. Valid till 30 Nov 2026. Shop: https://yourbrand.in/s/x7Qa Reply STOP to opt out",
            footer: "Reply STOP to opt out",
            shortUrl: "https://yourbrand.in/s/x7Qa",
        },
    },
    {
        id: "otp",
        name: "OTP Code",
        tag: "546372",
        icon: "🔐",
        description: "Company authentication verification code",
        data: {
            templateType: "otp",
            campaignName: "Authentication Verification OTP",
            otpCode: "546372",
            body: "546372 is your Company verification code. Do not share this code with anyone.",
            footer: "",
        },
    },
    {
        id: "welcome",
        name: "Welcome",
        tag: "10% OFF",
        icon: "👋",
        description: "Onboarding welcome coupon with store link",
        data: {
            templateType: "welcome",
            campaignName: "Welcome offer - November",
            body: "Hi Aarav, welcome to Company! Enjoy 10% off your first order with code WELCOME10 at https://yourbrand.in/welcome Reply STOP to opt out",
            footer: "Reply STOP to opt out",
            shortUrl: "https://yourbrand.in/welcome",
        },
    },
];

const SmsCampaign = () => {
    const renderTemplateFields = useCallback(({ templateType, formData, onChangeField }) => (
        <div className="p-12 rounded-10 bg-white" style={{ border: "1px solid #e2e8f0" }}>
            {templateType === "otp" && (
                <>
                    <div className="flex items-center gap-6 mb-10 text-primary">
                        <span style={{ fontSize: "16px" }}>🔐</span>
                        <h6 className="small-text font-700 text-dark">OTP Code Settings</h6>
                    </div>
                    <div className="grid-cols-1 gap-10">
                        <Fields
                            type="input"
                            label="Sample OTP Code"
                            value={formData.otpCode || "546372"}
                            onChange={(val) => {
                                onChangeField("otpCode", val);
                                onChangeField("body", `${val} is your Company verification code. Do not share this code with anyone.`);
                            }}
                            placeholder="546372"
                        />
                        <Fields
                            type="textarea"
                            label="SMS Message Body"
                            value={formData.body || "546372 is your Company verification code. Do not share this code with anyone."}
                            onChange={(val) => onChangeField("body", val)}
                            style={{ minHeight: "80px", width: "96%" }}
                        />
                    </div>
                </>
            )}

            {templateType === "promotion" && (
                <>
                    <div className="flex items-center gap-6 mb-10 text-primary">
                        <span style={{ fontSize: "16px" }}>🎉</span>
                        <h6 className="mid-text font-500 text-dark">Promotion Offer Settings</h6>
                    </div>
                    <div className="grid-cols-1 gap-10">
                        <Fields
                            type="input"
                            label="Trackable Short Link"
                            value={formData.shortUrl || "https://yourbrand.in/s/x7Qa"}
                            onChange={(val) => onChangeField("shortUrl", val)}
                            placeholder="https://yourbrand.in/s/x7Qa"
                        />
                        <Fields
                            type="textarea"
                            label="SMS Message Body"
                            value={formData.body || "Hi Aarav, enjoy 20% OFF on select items at Company. Valid till 30 Nov 2026. Shop: https://yourbrand.in/s/x7Qa Reply STOP to opt out"}
                            onChange={(val) => onChangeField("body", val)}
                            style={{ minHeight: "110px", width: "96%" }}
                        />
                        <Fields
                            type="input"
                            label="Opt-out Text"
                            value={formData.footer || "Reply STOP to opt out"}
                            onChange={(val) => onChangeField("footer", val)}
                            placeholder="Reply STOP to opt out"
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
                            label="SMS Message Body"
                            value={formData.body || "Hi Aarav, welcome to Company! Enjoy 10% off your first order with code WELCOME10 at https://yourbrand.in/welcome Reply STOP to opt out"}
                            onChange={(val) => onChangeField("body", val)}
                            style={{ minHeight: "110px", width: "96%" }}
                        />
                        <Fields
                            type="input"
                            label="Opt-out Text"
                            value={formData.footer || "Reply STOP to opt out"}
                            onChange={(val) => onChangeField("footer", val)}
                            placeholder="Reply STOP to opt out"
                        />
                    </div>
                </>
            )}
        </div>
    ), []);

    const footerMeta = useCallback((charCount) => {
        const segments = charCount <= 160 ? 1 : Math.ceil(charCount / 153);
        return `${charCount} characters, ${segments} SMS segment${segments > 1 ? "s" : ""}`;
    }, []);

    return (
        <CampaignLayout
            channel="sms"
            title="⚡ SMS Campaign"
            subtitle="Choose from pre-approved SMS templates"
            templateSectionLabel="Select SMS Template"
            templates={SMS_TEMPLATES}
            initialTemplateId="promotion"
            accentColor="#1e293b"
            accentBg="#f8fafc"
            footerMeta={footerMeta}
            renderTemplateFields={renderTemplateFields}
        />
    );
};

export default React.memo(SmsCampaign);
