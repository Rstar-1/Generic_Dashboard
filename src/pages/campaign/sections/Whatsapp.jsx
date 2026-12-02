import React, { useCallback } from "react";
import Fields from "../../../components/forms/Fields";
import CampaignLayout from "../../../components/layout/sections/CampaignLayout";

const WHATSAPP_TEMPLATES = [
    {
        id: "promotion",
        name: "Promotion",
        tag: "20% OFF",
        icon: "🎉",
        description: "Special offer banner with quick reply button",
        data: {
            templateType: "promotion",
            campaignName: "Festive Special Offer - 20% OFF",
            header: "",
            body: "Hi Aarav,\n\nEnjoy 20% OFF on select items at Company.\n\nThis limited-time offer is valid until 30 Nov 2026.\n\nReply SHOP to see what's included!",
            footer: "",
            buttonLabel: "SHOP",
            buttonType: "reply",
        },
    },
    {
        id: "otp",
        name: "OTP Code",
        tag: "546372",
        icon: "🔐",
        description: "Security verification code with one-tap copy button",
        data: {
            templateType: "otp",
            campaignName: "Authentication Verification OTP",
            otpCode: "546372",
            header: "",
            body: "546372 is your verification code. For your security, do not share this code.",
            footer: "",
            buttonLabel: "Copy Code",
            buttonType: "copy_code",
        },
    },
    {
        id: "welcome",
        name: "Welcome",
        tag: "10% OFF",
        icon: "👋",
        description: "Onboarding welcome message with Shop now action",
        data: {
            templateType: "welcome",
            campaignName: "Welcome offer - November",
            header: "Welcome to [Company]",
            body: "Hi Aarav, thanks for joining us! Enjoy 10% off your first order with code WELCOME10.",
            footer: "Reply STOP to opt out",
            buttonLabel: "Shop now",
            buttonType: "url",
        },
    },
];

const WhatsappCampaign = () => {
    const renderTemplateFields = useCallback(({ templateType, formData, onChangeField }) => (
        <div className="p-12 rounded-10 bg-white" style={{ border: "1px solid #e2e8f0" }}>
            {templateType === "otp" && (
                <>
                    <div className="flex items-center gap-6 mb-10 text-primary">
                        <span style={{ fontSize: "16px" }}>🔐</span>
                        <h6 className="small-text font-700 text-dark">OTP Verification Settings</h6>
                    </div>
                    <div className="grid-cols-1 gap-10">
                        <Fields
                            type="input"
                            label="Sample OTP Code"
                            value={formData.otpCode || "546372"}
                            onChange={(val) => {
                                onChangeField("otpCode", val);
                                onChangeField("body", `${val} is your verification code. For your security, do not share this code.`);
                            }}
                            placeholder="546372"
                        />
                        <Fields
                            type="textarea"
                            label="Message body"
                            value={formData.body || "546372 is your verification code. For your security, do not share this code."}
                            onChange={(val) => onChangeField("body", val)}
                            style={{ minHeight: "80px", width: "96%" }}
                        />
                        <Fields
                            type="input"
                            label="One-tap Button Label"
                            value={formData.buttonLabel || "Copy Code"}
                            onChange={(val) => onChangeField("buttonLabel", val)}
                            placeholder="Copy Code"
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
                        <div
                            className="p-10 rounded-8 flex items-center justify-between"
                            style={{ backgroundColor: "#f0fdf4", border: "1px solid #bbf7d0" }}
                        >
                            <div className="flex items-center gap-8">
                                <span style={{ fontSize: "20px" }}>🎁</span>
                                <div>
                                    <p className="small-text font-700 text-dark">Special Offer Banner Included</p>
                                    <p className="mini-text text-gray" style={{ fontSize: "11px" }}>
                                        Includes 3D Gift Box, Shopping Bags &amp; Limited Time Only Tag
                                    </p>
                                </div>
                            </div>
                            <span className="mini-text font-700 text-success">Active</span>
                        </div>
                        <Fields
                            type="textarea"
                            label="Promotion Message Body"
                            value={formData.body || "Hi Aarav,\n\nEnjoy 20% OFF on select items at Company.\n\nThis limited-time offer is valid until 30 Nov 2026.\n\nReply SHOP to see what's included!"}
                            onChange={(val) => onChangeField("body", val)}
                            style={{ minHeight: "120px", width: "96%" }}
                        />
                        <Fields
                            type="input"
                            label="Quick Reply Button"
                            value={formData.buttonLabel || "SHOP"}
                            onChange={(val) => onChangeField("buttonLabel", val)}
                            placeholder="SHOP"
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
                            type="input"
                            label="Header"
                            value={formData.header || "Welcome to [Company]"}
                            onChange={(val) => onChangeField("header", val)}
                            placeholder="Welcome to [Company]"
                        />
                        <Fields
                            type="textarea"
                            label="Message body"
                            value={formData.body || "Hi Aarav, thanks for joining us! Enjoy 10% off your first order with code WELCOME10."}
                            onChange={(val) => onChangeField("body", val)}
                            placeholder="Hi {name}, thanks for joining us! Enjoy 10% off your first order with code WELCOME10."
                            style={{ minHeight: "110px", width: "96%" }}
                        />
                        <Fields
                            type="input"
                            label="Footer"
                            value={formData.footer || "Reply STOP to opt out"}
                            onChange={(val) => onChangeField("footer", val)}
                            placeholder="Reply STOP to opt out"
                        />
                        <Fields
                            type="input"
                            label="Action Button Label"
                            value={formData.buttonLabel || "Shop now"}
                            onChange={(val) => onChangeField("buttonLabel", val)}
                            placeholder="Shop now"
                        />
                    </div>
                </>
            )}
        </div>
    ), []);

    return (
        <CampaignLayout
            channel="whatsapp"
            title="Whatsapp Campaign"
            subtitle="Choose from 3 pre-approved Meta WhatsApp templates"
            templates={WHATSAPP_TEMPLATES}
            initialTemplateId="welcome"
            accentColor="#005c4b"
            accentBg="#f0fdf4"
            renderTemplateFields={renderTemplateFields}
        />
    );
};

export default React.memo(WhatsappCampaign);
