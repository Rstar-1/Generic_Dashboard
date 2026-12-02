import React, { useState, useMemo, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Container from "../../common/Container";
import Fields from "../../forms/Fields";
import Tab from "../../common/Tab";
import Button from "../../common/Button";
import { showToast } from "../../common/Toast";
import {
    canAccessPage,
    useCurrentUser,
    isAdminOrDevAdmin,
    isFullAccess,
    isScopedItemVisible,
} from "../../../utils";
import { AVATAR_PALETTE } from "../../../utils/apiData";
import { getLeadsApi, getTemplatesApi } from "../../../api";
import { sendCampaign } from "../../../feature/campaignSlice";
import { CHANNELS, SAVED_TEMPLATES } from "../../../pages/campaign/campaignConstants";

const USER_FILTERS = ["All", "Enquiry", "Leads"];

const extractLeadsArray = (res) => {
    const payload = res?.data !== undefined ? res.data : res;
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.leads)) return payload.leads;
    if (Array.isArray(payload?.data)) return payload.data;
    return [];
};

/* ==========================================================================
   SHARED UI & MOCKUP COMPONENTS (from campaignComponents)
   ========================================================================== */

export const ChannelFolderIcon = React.memo(({ type = "whatsapp", size = 48 }) => {
    const height = Math.round((size * 64) / 80);

    return (
        <div style={{ position: "relative", width: `${size}px`, height: `${height}px` }}>
            <svg width={size} height={height} viewBox="0 0 80 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                    d="M6 14C6 9.58172 9.58172 6 14 6H29.5C32.3 6 34.9 7.4 36.3 9.8L38.2 13H68C72.4183 13 76 16.5817 76 21V52C76 56.4183 72.4183 60 68 60H14C9.58172 60 6 56.4183 6 52V14Z"
                    fill="#ffedd5"
                />
                <path
                    d="M4 22C4 17.5817 7.58172 14 12 14H68C72.4183 14 76 17.5817 76 22V52C76 56.4183 72.4183 60 68 60H12C7.58172 60 4 56.4183 4 52V22Z"
                    fill="#fed7aa"
                />
            </svg>
            <div
                style={{
                    position: "absolute",
                    top: "44%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    pointerEvents: "none",
                }}
            >
                {type === "whatsapp" && (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ea580c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                    </svg>
                )}
                {type === "gmail" && (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ea580c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                        <polyline points="22,6 12,13 2,6" />
                    </svg>
                )}
                {type === "sms" && (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ea580c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                        <line x1="8" y1="10" x2="8.01" y2="10" />
                        <line x1="12" y1="10" x2="12.01" y2="10" />
                        <line x1="16" y1="10" x2="16.01" y2="10" />
                    </svg>
                )}
            </div>
        </div>
    );
});
ChannelFolderIcon.displayName = "ChannelFolderIcon";

export const TemplateFolderIcon = React.memo(({ size = 28 }) => {
    const height = Math.round((size * 64) / 80);

    return (
        <svg width={size} height={height} viewBox="0 0 80 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
                d="M6 14C6 9.58172 9.58172 6 14 6H29.5C32.3 6 34.9 7.4 36.3 9.8L38.2 13H68C72.4183 13 76 16.5817 76 21V52C76 56.4183 72.4183 60 68 60H14C9.58172 60 6 56.4183 6 52V14Z"
                fill="#ffedd5"
            />
            <path
                d="M4 22C4 17.5817 7.58172 14 12 14H68C72.4183 14 76 17.5817 76 22V52C76 56.4183 72.4183 60 68 60H12C7.58172 60 4 56.4183 4 52V22Z"
                fill="#fed7aa"
            />
        </svg>
    );
});
TemplateFolderIcon.displayName = "TemplateFolderIcon";

export const ChannelSelector = React.memo(({ activeChannel, onSelectChannel }) => {
    const { user: currentUser, role: userRole } = useCurrentUser();
    const visibleChannels = useMemo(() => {
        return CHANNELS.filter((ch) => {
            const pageName = ch.id === "sms" ? "SMS Campaign" : ch.id === "gmail" ? "Gmail Campaign" : "Whatsapp Campaign";
            return canAccessPage(currentUser || userRole, pageName, "Campaign");
        });
    }, [currentUser, userRole]);

    return (
        <div className="mb-20">
            <label className="small-text font-500 text-gray mb-8 block">Send through</label>
            <div className="flex items-center gap-14">
                {visibleChannels.map((ch) => {
                    const isSelected = activeChannel === ch.id;
                    return (
                        <div
                            key={ch.id}
                            onClick={() => onSelectChannel(ch.id)}
                            className="flex flex-column items-center justify-center p-14 rounded-12 cursor-pointer bg-white"
                            style={{
                                flex: 1,
                                minHeight: "92px",
                                border: isSelected ? "1.5px solid #2563eb" : "1px solid #e2e8f0",
                                boxShadow: isSelected ? "0 2px 8px rgba(37,99,235,0.08)" : "none",
                                transition: "all 0.15s ease",
                            }}
                        >
                            <ChannelFolderIcon type={ch.id} size={46} />
                            <span
                                className="small-text font-600 mt-6"
                                style={{ color: isSelected ? "#0f172a" : "#475569" }}
                            >
                                {ch.name}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
});
ChannelSelector.displayName = "ChannelSelector";

export const SendingToChips = React.memo(({ selectedUsers }) => {
    const displayed = selectedUsers.slice(0, 4);
    const remaining = selectedUsers.length - displayed.length;

    return (
        <div>
            <label className="mini-text font-500 text-gray">Sending to</label>
            <div className="flex flex-wrap items-center gap-8 mt-3">
                {displayed.map((u) => (
                    <div key={u.id} className="flex items-center gap-6 py-3 pl-4 pr-10 rounded-20 bg-tertiary">
                        <div className="rounded-20 icon flex items-center justify-center bg-white">
                            <p className="mini-text font-500 text-primary">{u.avatar}</p>
                        </div>
                        <p className="mini-text font-500 text-gray">
                            {u.name.split(" ")[0]}
                        </p>
                    </div>
                ))}
                {remaining > 0 && (
                    <p className="mini-text text-gray">+{remaining} more</p>
                )}
            </div>
        </div>
    );
});
SendingToChips.displayName = "SendingToChips";

export const WhatsappSpecialOfferBanner = React.memo(() => (
    <div className="w-full rounded-10 overflow-hidden mb-10 relative">
        <div className="flex items-center bg-forth p-10 justify-between">
            <div
                className="flex flex-column items-start justify-center"
                style={{
                    backgroundColor: "#135436",
                    borderRadius: "8px",
                    padding: "10px 14px",
                    boxShadow: "0 2px 4px rgba(0,0,0,0.15)",
                    transform: "rotate(-2deg)",
                }}
            >
                <span style={{ color: "#ffffff", fontWeight: "800", fontSize: "17px", lineHeight: "1.1", letterSpacing: "0.5px", fontFamily: "system-ui, -apple-system, sans-serif" }}>
                    SPECIAL
                </span>
                <span style={{ color: "#ffffff", fontWeight: "800", fontSize: "17px", lineHeight: "1.1", letterSpacing: "0.5px", fontFamily: "system-ui, -apple-system, sans-serif", marginBottom: "6px" }}>
                    OFFER
                </span>
                <div style={{ backgroundColor: "#facc15", borderRadius: "4px", padding: "2px 6px" }}>
                    <span style={{ color: "#135436", fontWeight: "800", fontSize: "8px", letterSpacing: "0.4px", whiteSpace: "nowrap" }}>
                        LIMITED TIME ONLY
                    </span>
                </div>
            </div>

            <div className="flex items-end gap-10" style={{ height: "100%", paddingBottom: "2px" }}>
                <div className="relative flex items-end">
                    <svg width="44" height="58" viewBox="0 0 54 70" fill="none">
                        <path d="M17 22C17 12 37 12 37 22" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
                        <rect x="6" y="20" width="42" height="48" rx="4" fill="#38bdf8" />
                        <rect x="6" y="32" width="42" height="6" fill="#0284c7" />
                        <rect x="6" y="44" width="42" height="6" fill="#0284c7" />
                    </svg>
                    <svg width="32" height="44" viewBox="0 0 40 54" fill="none" style={{ marginLeft: "-14px", marginBottom: "0px" }}>
                        <path d="M12 18C12 10 28 10 28 18" stroke="#fb923c" strokeWidth="3.5" strokeLinecap="round" />
                        <rect x="4" y="16" width="32" height="36" rx="4" fill="#fb923c" />
                        <path d="M14 26C14 30 26 30 26 26" stroke="#ea580c" strokeWidth="2.5" strokeLinecap="round" />
                    </svg>
                </div>
                <svg width="52" height="60" viewBox="0 0 60 70" fill="none">
                    <path d="M23 16C16 10 14 18 26 19C14 20 16 28 23 22" fill="#dc2626" />
                    <path d="M37 16C44 10 46 18 34 19C46 20 44 28 37 22" fill="#dc2626" />
                    <circle cx="30" cy="19" r="4" fill="#b91c1c" />
                    <rect x="4" y="20" width="52" height="12" rx="3" fill="#facc15" />
                    <rect x="25" y="20" width="10" height="12" fill="#dc2626" />
                    <rect x="8" y="32" width="44" height="34" rx="2" fill="#eab308" />
                    <rect x="25" y="32" width="10" height="34" fill="#dc2626" />
                </svg>
            </div>
        </div>
    </div>
));
WhatsappSpecialOfferBanner.displayName = "WhatsappSpecialOfferBanner";

export const WhatsappTemplateMockup = React.memo(({ templateType = "welcome", formData = {}, sampleUserName = "Aarav" }) => {
    const isPromotion = templateType === "promotion";
    const isOtp = templateType === "otp";
    const isWelcome = !isPromotion && !isOtp;
    const time = isPromotion ? "11:10 AM" : isOtp ? "11:11 AM" : "10:17 AM";

    return (
        <div>
            <div
                className="rounded-16 overflow-hidden d-shadow"
                style={{
                    backgroundColor: "#efeae2",
                    border: "1px solid #cbd5e1",
                    backgroundImage: "radial-gradient(#d5cebe 0.75px, transparent 0.75px)",
                    backgroundSize: "12px 12px",
                }}
            >
                <div className="p-12 px-14 flex items-center gap-10" style={{ backgroundColor: "#005c4b" }}>
                    <div
                        className="rounded-full flex items-center justify-center font-700 text-white flex-shrink-0"
                        style={{ width: 34, height: 34, backgroundColor: "#128c7e", fontSize: "16px" }}
                    >
                        C
                    </div>
                    <div>
                        <p className="small-text font-700 text-white leading-tight">Company</p>
                        <p className="mini-text text-white" style={{ opacity: 0.85, fontSize: "11px" }}>Business account</p>
                    </div>
                </div>

                <div className="p-12 pb-14">
                    <div className="rounded-12 p-12 relative" style={{ backgroundColor: "#dcf8c6", maxWidth: "94%" }}>
                        {isPromotion && (
                            <div>
                                <WhatsappSpecialOfferBanner />
                                {formData.body ? (
                                    <div className="mini-text text-dark" style={{ lineHeight: "1.45", fontSize: "12.5px", whiteSpace: "pre-line" }}>
                                        {formData.body}
                                    </div>
                                ) : (
                                    <div className="mini-text text-dark" style={{ lineHeight: "1.45", fontSize: "12.5px" }}>
                                        <p className="mb-6">Hi {sampleUserName},</p>
                                        <p className="mb-6">Enjoy <strong>20% OFF</strong> on select items at Company.</p>
                                        <p className="mb-6">This limited-time offer is valid until 30 Nov 2026.</p>
                                        <p>Reply SHOP to see what&apos;s included!</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {isOtp && (
                            <div className="py-2">
                                <p className="small-text text-dark" style={{ lineHeight: "1.45", fontSize: "13px" }}>
                                    <strong>{formData.otpCode || "546372"}</strong> is your verification code. For your security, do not share this code.
                                </p>
                            </div>
                        )}

                        {isWelcome && (
                            <div>
                                <div className="small-text font-700 text-dark mb-4 flex items-center gap-6">
                                    <span>Welcome to</span>
                                    <span style={{ backgroundColor: "#e0e7ff", color: "#2563eb", borderRadius: "4px", padding: "1px 6px", fontSize: "12px", fontWeight: "700" }}>
                                        [Company]
                                    </span>
                                </div>
                                <p className="mini-text text-dark" style={{ lineHeight: "1.45", fontSize: "12.5px" }}>
                                    {formData.body || `Hi ${sampleUserName}, thanks for joining us! Enjoy 10% off your first order with code WELCOME10.`}
                                </p>
                                <p className="mini-text text-gray mt-6" style={{ fontSize: "11px", color: "#64748b" }}>
                                    {formData.footer || "Reply STOP to opt out"}
                                </p>
                            </div>
                        )}

                        <div className="text-right mt-4">
                            <span className="mini-text text-gray" style={{ fontSize: "10.5px", color: "#64748b" }}>{time}</span>
                        </div>
                    </div>

                    <div className="mt-10" style={{ maxWidth: "94%" }}>
                        {isPromotion && (
                            <button
                                type="button"
                                className="w-full py-8 px-12 rounded-10 bg-white flex items-center justify-center gap-6 cursor-pointer border-0 d-shadow"
                                style={{ color: "#0284c7", border: "1px solid #e2e8f0", fontWeight: "600", fontSize: "13.5px" }}
                            >
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="17 1 21 5 17 9" />
                                    <path d="M3 11V9a4 4 0 0 1 4-4h14" />
                                    <polyline points="7 23 3 19 7 15" />
                                    <path d="M21 13v2a4 4 0 0 1-4 4H3" />
                                </svg>
                                <span>{formData.buttonLabel || "SHOP"}</span>
                            </button>
                        )}

                        {isOtp && (
                            <button
                                type="button"
                                className="w-full py-8 px-12 rounded-10 bg-white flex items-center justify-center gap-8 cursor-pointer border-0 d-shadow"
                                style={{ color: "#0284c7", border: "1px solid #e2e8f0", fontWeight: "600", fontSize: "13.5px" }}
                            >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                                </svg>
                                <span>{formData.buttonLabel || "Copy Code"}</span>
                            </button>
                        )}

                        {isWelcome && (
                            <button
                                type="button"
                                className="w-full py-8 px-12 rounded-10 bg-white flex items-center justify-center gap-6 cursor-pointer border-0 d-shadow"
                                style={{ color: "#0284c7", border: "1px solid #e2e8f0", fontWeight: "600", fontSize: "13.5px" }}
                            >
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                                    <polyline points="15 3 21 3 21 9" />
                                    <line x1="10" y1="14" x2="21" y2="3" />
                                </svg>
                                <span>{formData.buttonLabel || "Shop now"}</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-6 mt-10 text-gray mini-text">
                <span>ⓘ</span>
                <span>Variables are filled with sample values here.</span>
            </div>
        </div>
    );
});
WhatsappTemplateMockup.displayName = "WhatsappTemplateMockup";

export const formatSmsBody = (text) => {
    if (!text) return "";
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    return text.split(urlRegex).map((part, i) =>
        part.match(urlRegex) ? (
            <span key={i} style={{ color: "#2563eb", wordBreak: "break-all" }}>{part}</span>
        ) : (
            part
        )
    );
};

export const SmsTemplateMockup = React.memo(({ templateType = "promotion", formData = {}, sampleUserName = "Aarav" }) => {
    const isOtp = templateType === "otp";
    const isPromotion = templateType === "promotion";
    const defaultBody = isOtp
        ? `${formData.otpCode || "546372"} is your Company verification code. Do not share this code with anyone.`
        : isPromotion
            ? `Hi ${sampleUserName}, enjoy 20% OFF on select items at Company. Valid till 30 Nov 2026. Shop: https://yourbrand.in/s/x7Qa Reply STOP to opt out`
            : `Hi ${sampleUserName}, welcome to Company! Enjoy 10% off your first order with code WELCOME10 at https://yourbrand.in/welcome Reply STOP to opt out`;

    return (
        <div style={{ maxWidth: "380px", margin: "0 auto" }}>
            <div
                className="overflow-hidden d-shadow"
                style={{
                    backgroundColor: "#f1f3f7",
                    border: "4px solid #1e293b",
                    borderRadius: "26px",
                    boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)",
                }}
            >
                <div className="pt-20 pb-12 px-16 flex flex-column items-center justify-center bg-white" style={{ borderBottom: "1px solid #e2e8f0" }}>
                    <div
                        className="rounded-full flex items-center justify-center font-700 text-white select-none"
                        style={{ width: 44, height: 44, backgroundColor: "#cbd5e1", color: "#ffffff", fontSize: "19px", fontWeight: "700" }}
                    >
                        C
                    </div>
                    <p className="font-700 text-dark uppercase tracking-wider mt-6 select-none" style={{ fontSize: "13px", color: "#1e293b", letterSpacing: "0.8px" }}>
                        COMPNY
                    </p>
                </div>

                <div className="p-16 pt-14 pb-24" style={{ minHeight: "170px" }}>
                    <div className="text-center mb-12">
                        <span className="mini-text text-gray font-500" style={{ color: "#94a3b8", fontSize: "11.5px" }}>
                            Today 11:23 AM
                        </span>
                    </div>
                    <div
                        className="p-14 px-16 select-text"
                        style={{ backgroundColor: "#e2e5eb", borderRadius: "18px", maxWidth: "96%", boxShadow: "0 1px 2px rgba(0,0,0,0.03)" }}
                    >
                        <p className="small-text text-dark" style={{ color: "#0f172a", fontSize: "13.5px", lineHeight: "1.5", wordBreak: "break-word", margin: 0 }}>
                            {formatSmsBody(formData.body || defaultBody)}
                        </p>
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-6 mt-10 text-gray mini-text">
                <span>ⓘ</span>
                <span>Variables are filled with sample values here.</span>
            </div>
        </div>
    );
});
SmsTemplateMockup.displayName = "SmsTemplateMockup";

export const GmailTemplateMockup = React.memo(({ templateType = "promotion", formData = {}, sampleUserName = "Aarav" }) => {
    const isOtp = templateType === "otp";
    const isPromotion = templateType === "promotion";
    const isWelcome = !isOtp && !isPromotion;

    const defaultFrom = isOtp ? "no-reply@yourbrand.in" : isPromotion ? "offers@yourbrand.in" : "welcome@yourbrand.in";
    const rawEmail = formData.fromEmail || defaultFrom;
    const senderEmail = rawEmail.startsWith("<") ? rawEmail : `<${rawEmail}>`;

    const defaultSubject = isOtp
        ? `${formData.otpCode || "546372"} is your verification code`
        : isPromotion
            ? `${sampleUserName}, enjoy 20% OFF – limited time only`
            : "Welcome to Company 🎉 Your 10% off is inside";

    return (
        <div style={{ maxWidth: "480px", margin: "0 auto" }}>
            <div className="rounded-16 overflow-hidden d-shadow bg-white" style={{ border: "1px solid #e2e8f0", boxShadow: "0 4px 20px rgba(0, 0, 0, 0.06)" }}>
                <div className="px-16 py-8 flex items-center justify-between" style={{ backgroundColor: "#f8fafc", borderBottom: "1px solid #f1f5f9" }}>
                    <span className="mini-text font-600 text-gray" style={{ fontSize: "11px", color: "#64748b" }}>Inbox</span>
                    <span className="mini-text text-gray" style={{ fontSize: "11px", color: "#64748b" }}>Preview as seen in Gmail</span>
                </div>

                <div className="p-16 pb-10 flex items-center gap-8 flex-wrap">
                    <h4 className="small-text font-700 text-dark leading-tight" style={{ fontSize: "16px", color: "#0f172a", margin: 0 }}>
                        {formData.subject || defaultSubject}
                    </h4>
                    <span className="px-6 py-1 rounded-4 font-600 mini-text" style={{ backgroundColor: "#e2e8f0", color: "#475569", fontSize: "10px" }}>
                        Inbox
                    </span>
                </div>

                <div className="px-16 pb-12 flex items-center justify-between">
                    <div className="flex items-center gap-10">
                        <div className="rounded-full flex items-center justify-center font-700 text-white flex-shrink-0" style={{ width: 36, height: 36, backgroundColor: "#0d9488", fontSize: "16px" }}>
                            C
                        </div>
                        <div>
                            <div className="flex items-center gap-6">
                                <span className="small-text font-700 text-dark" style={{ fontSize: "13px", color: "#0f172a" }}>Company</span>
                                <span className="mini-text text-gray" style={{ fontSize: "11.5px", color: "#64748b" }}>{senderEmail}</span>
                            </div>
                            <p className="mini-text text-gray" style={{ fontSize: "11px", color: "#64748b", margin: 0 }}>to me</p>
                        </div>
                    </div>
                    <span className="mini-text text-gray" style={{ fontSize: "11.5px", color: "#64748b" }}>
                        {isWelcome ? "10:17 AM" : "11:23 AM"}
                    </span>
                </div>

                <div className="p-16" style={{ backgroundColor: "#f4f7f5", borderTop: "1px solid #f1f5f9" }}>
                    {isPromotion && (
                        <div className="rounded-12 overflow-hidden bg-white d-shadow" style={{ border: "1px solid #e2e8f0" }}>
                            {formData.bannerIncluded !== false && (
                                <div style={{ padding: "10px 10px 0" }}>
                                    {formData.bannerImageUrl ? (
                                        <div style={{ borderRadius: "10px", overflow: "hidden", maxHeight: "160px" }}>
                                            <img
                                                src={formData.bannerImageUrl}
                                                alt="Special Offer Banner"
                                                style={{ width: "100%", height: "auto", maxHeight: "160px", objectFit: "cover", display: "block" }}
                                            />
                                        </div>
                                    ) : (
                                        <WhatsappSpecialOfferBanner />
                                    )}
                                </div>
                            )}

                            <div className="p-16 pt-10">
                                <p className="small-text text-dark mb-10" style={{ fontSize: "13px" }}>Hi {sampleUserName},</p>
                                {formData.body ? (
                                    <div className="small-text text-dark mb-16" style={{ fontSize: "13px", lineHeight: "1.5", whiteSpace: "pre-line" }}>
                                        {formData.body}
                                    </div>
                                ) : (
                                    <>
                                        <p className="small-text text-dark mb-6" style={{ fontSize: "13px", lineHeight: "1.5" }}>
                                            Enjoy <strong>20% OFF</strong> on select items at Company.
                                        </p>
                                        <p className="small-text text-dark mb-16" style={{ fontSize: "13px", lineHeight: "1.5" }}>
                                            This limited-time offer is valid until 30 Nov 2026.
                                        </p>
                                    </>
                                )}
                                {(formData.buttonLabel || isPromotion) && (
                                    <button
                                        type="button"
                                        onClick={() => { if (formData.buttonUrl) window.open(formData.buttonUrl, "_blank"); }}
                                        className="px-20 py-10 rounded-8 font-700 small-text text-white border-0 cursor-pointer transition-all"
                                        style={{ backgroundColor: "#047857", color: "#ffffff", fontSize: "13.5px", boxShadow: "0 2px 4px rgba(4, 120, 87, 0.2)" }}
                                    >
                                        {formData.buttonLabel || "Shop now"}
                                    </button>
                                )}
                            </div>

                            <div className="p-12 text-center mini-text text-gray" style={{ borderTop: "1px solid #f1f5f9", backgroundColor: "#ffffff", fontSize: "11px", color: "#64748b" }}>
                                You received this because you opted in. <span style={{ textDecoration: "underline", cursor: "pointer" }}>Unsubscribe</span>
                            </div>
                        </div>
                    )}

                    {isOtp && (
                        <div className="rounded-12 overflow-hidden bg-white p-20 d-shadow" style={{ border: "1px solid #e2e8f0" }}>
                            <p className="small-text text-dark mb-12" style={{ fontSize: "13.5px" }}>Hi {sampleUserName},</p>
                            <p className="small-text text-dark mb-12" style={{ fontSize: "13.5px" }}>Your verification code is</p>
                            <div className="my-16">
                                <h2 className="font-800 text-dark" style={{ fontSize: "36px", letterSpacing: "8px", color: "#0f172a", fontFamily: "monospace, system-ui", margin: 0 }}>
                                    {formData.otpCode || "546372"}
                                </h2>
                            </div>
                            <p className="small-text text-dark mb-24" style={{ fontSize: "13px", color: "#334155", lineHeight: "1.5", whiteSpace: "pre-line" }}>
                                {formData.securityNote || formData.body || "For your security, do not share this code. It expires in 10 minutes."}
                            </p>
                            <div className="pt-14 bordh mini-text text-gray" style={{ fontSize: "11.5px", color: "#64748b" }}>
                                {formData.footer || "If you did not request this, ignore this email."}
                            </div>
                        </div>
                    )}

                    {isWelcome && (
                        <div className="rounded-12 overflow-hidden bg-white d-shadow" style={{ border: "1px solid #e2e8f0" }}>
                            <div className="p-16 text-center text-white" style={{ background: "linear-gradient(135deg, #0d9488 0%, #135436 100%)" }}>
                                <h3 className="mid-text font-700 text-white mb-4">Welcome to Company</h3>
                                <p className="small-text text-white" style={{ opacity: 0.9 }}>We&apos;re so glad you&apos;re here</p>
                            </div>
                            <div className="p-16 text-center">
                                <p className="small-text font-500 text-dark">Hi <strong>{sampleUserName}</strong>, thanks for joining us!</p>
                                <p className="small-text text-dark mt-2">
                                    Enjoy <strong style={{ color: "#16a34a" }}>10% off</strong> your first order with code WELCOME10.
                                </p>
                                <button
                                    type="button"
                                    className="w-full mt-14 py-9 rounded-8 font-600 small-text text-white border-0 cursor-pointer"
                                    style={{ backgroundColor: "#135436" }}
                                >
                                    {formData.buttonLabel || "Shop now"} →
                                </button>
                            </div>
                            <div className="p-10 text-center mini-text text-gray" style={{ borderTop: "1px solid #f1f5f9", fontSize: "11px", color: "#64748b" }}>
                                You received this because you opted in. <span style={{ textDecoration: "underline" }}>Unsubscribe</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {isOtp && (
                <p className="mini-text text-gray mt-8 mb-2" style={{ fontSize: "11.5px", color: "#64748b" }}>
                    Inbox preview text: &quot;{formData.previewText || "For your security, do not share this code."}&quot;
                </p>
            )}
            <div className="flex items-center gap-6 mt-4 text-gray mini-text">
                <span>ⓘ</span>
                <span>Variables are filled with sample values here.</span>
            </div>
        </div>
    );
});
GmailTemplateMockup.displayName = "GmailTemplateMockup";

const CHANNEL_MOCKUPS = {
    whatsapp: WhatsappTemplateMockup,
    sms: SmsTemplateMockup,
    gmail: GmailTemplateMockup,
};

/* ==========================================================================
   GENERIC CAMPAIGN LAYOUT (Used directly by Whatsapp, Gmail, and SMS pages)
   ========================================================================== */

const CampaignLayout = React.memo(({
    channel = "whatsapp",
    title,
    subtitle,
    headerBadge,
    previewTabLabel = "📱 Preview",
    templateSectionLabel = "Select Message Template",
    templates = [],
    initialTemplateId = "promotion",
    accentColor = "#005c4b",
    accentBg = "#f0fdf4",
    previewBanner,
    footerMeta,
    footerSubtext,
    renderCommonFields,
    renderTemplateFields,
    renderPreview,
}) => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user: currentUser, role: userRole, isAdmin } = useCurrentUser();

    const activeChannel = useMemo(() => {
        const lower = String(channel || "").toLowerCase();
        if (lower === "gmail") return "gmail";
        if (lower === "sms") return "sms";
        return "whatsapp";
    }, [channel]);

    const effectiveIsAdmin = useMemo(() => {
        const roleStr = String(userRole || currentUser?.role || currentUser?.rolename || "").toLowerCase().trim();
        return Boolean(
            isAdmin ||
            isAdminOrDevAdmin(currentUser || userRole) ||
            roleStr.includes("admin") ||
            isFullAccess(currentUser?.permissions || currentUser?.pages)
        );
    }, [isAdmin, currentUser, userRole]);

    const channelPageName = useMemo(() => {
        if (activeChannel === "sms") return "SMS Campaign";
        if (activeChannel === "gmail") return "Gmail Campaign";
        return "Whatsapp Campaign";
    }, [activeChannel]);

    const hasChannelAccess = useMemo(
        () => canAccessPage(currentUser || userRole, channelPageName, "Campaign"),
        [currentUser, userRole, channelPageName]
    );

    useEffect(() => {
        if (!hasChannelAccess) {
            const channelOptions = [
                { id: "whatsapp", page: "Whatsapp Campaign" },
                { id: "gmail", page: "Gmail Campaign" },
                { id: "sms", page: "SMS Campaign" },
            ];
            const fallback = channelOptions.find(
                (ch) => ch.id !== activeChannel && canAccessPage(currentUser || userRole, ch.page, "Campaign")
            );
            if (fallback) {
                showToast(`Access to ${activeChannel.toUpperCase()} Campaign is not permitted for your role. Redirecting to ${fallback.id.toUpperCase()}.`, "warning");
                navigate(`/campaign/${fallback.id}`, { replace: true });
            } else {
                showToast("Access to Campaign channels is not permitted for your role.", "warning");
                navigate("/dashboard", { replace: true });
            }
        }
    }, [hasChannelAccess, activeChannel, currentUser, userRole, navigate]);

    const reduxIsSending = useSelector((state) => state.campaigns?.isSending);
    const [localIsSending, setLocalIsSending] = useState(false);
    const isSending = Boolean(reduxIsSending || localIsSending);

    const [selectedUserIds, setSelectedUserIds] = useState([]);
    const [userSearchQuery, setUserSearchQuery] = useState("");
    const [userFilter, setUserFilter] = useState("All");
    const [apiLeads, setApiLeads] = useState([]);
    const [loadingLeads, setLoadingLeads] = useState(true);
    const [channelTemplates, setChannelTemplates] = useState(SAVED_TEMPLATES);

    const defaultTpl = useMemo(
        () => templates.find((t) => t.id === initialTemplateId) || templates[0],
        [templates, initialTemplateId]
    );

    const [selectedTemplateId, setSelectedTemplateId] = useState(initialTemplateId);
    const [activeView, setActiveView] = useState("form");
    const [rightTab, setRightTab] = useState("preview");
    const [formData, setFormData] = useState(() => ({
        templateType: initialTemplateId,
        campaignName: "Festive offer - November",
        header: "Welcome to {company}",
        subject: "Aarav, enjoy 20% OFF – limited time only",
        body: "Enjoy 20% OFF on select items at Company.\nThis limited-time offer is valid until 30 Nov 2026.",
        footer: "You received this because you opted in. Unsubscribe",
        buttonLabel: "Shop now",
        fromEmail: "offers@yourbrand.in",
        otpCode: "546372",
        ...(defaultTpl?.data || {}),
    }));

    // Reset active template defaults when channel changes
    useEffect(() => {
        if (defaultTpl?.data) {
            setSelectedTemplateId(defaultTpl.id);
            setFormData((prev) => ({ ...prev, ...defaultTpl.data }));
        }
    }, [activeChannel, defaultTpl]);

    // Fetch pre-approved templates for right sidebar
    useEffect(() => {
        let isMounted = true;
        getTemplatesApi(activeChannel)
            .then((res) => {
                const list = res?.data !== undefined ? res.data : res;
                if (isMounted && Array.isArray(list) && list.length > 0) {
                    setChannelTemplates(
                        list.map((tpl) => ({
                            id: tpl.id || tpl.templateType,
                            name: tpl.title || tpl.name || "Template",
                            description: tpl.description || "",
                            header: tpl.header || "",
                            subject: tpl.subject || "",
                            body: tpl.body || "",
                            footer: tpl.footer || "",
                            buttonLabel: tpl.buttonLabel || "",
                            buttonType: tpl.buttonType || "url",
                            templateType: tpl.templateType || "promotion",
                            otpCode: tpl.otpCode || "",
                            shortUrl: tpl.shortUrl || "",
                            time: "Now",
                        }))
                    );
                }
            })
            .catch(() => {});
        return () => {
            isMounted = false;
        };
    }, [activeChannel]);

    // Fetch audience recipients from Leads.jsx Enquiry & Leads tabs (excluding Orders & Trash)
    const fetchCampaignLeads = useCallback(async () => {
        setLoadingLeads(true);
        try {
            const baseParams = { isDeleted: false, limit: "all" };
            if (!effectiveIsAdmin && currentUser) {
                const uId = currentUser._id || currentUser.id || currentUser.userId;
                if (uId) {
                    baseParams.userId = uId;
                    baseParams.createdBy = uId;
                }
                const roleStr = String(userRole || currentUser.role || currentUser.rolename || "").toLowerCase().trim();
                if (roleStr === "vendor" || roleStr.includes("vendor")) {
                    const uMobile = currentUser.mobile || currentUser.phone;
                    if (uMobile) {
                        baseParams.vendorMobile = uMobile;
                        baseParams.clientKey = uMobile;
                    }
                }
            }

            const [enquiryRes, manualRes] = await Promise.all([
                getLeadsApi({ ...baseParams, category: "enquiry" }),
                getLeadsApi({ ...baseParams, category: "manual" }),
            ]);

            const mergedRaw = [
                ...extractLeadsArray(enquiryRes),
                ...extractLeadsArray(manualRes),
            ];

            const seenKeys = new Set();
            const filteredList = mergedRaw.filter((item) => {
                if (!item || item.isDeleted) return false;
                const cat = String(item.category || "enquiry").toLowerCase().trim();
                if (cat !== "enquiry" && cat !== "manual") return false;
                if (!effectiveIsAdmin && !isScopedItemVisible(item, currentUser)) return false;

                const uniqueKey = String(item._id || item.id || item.customId || "");
                if (!uniqueKey || seenKeys.has(uniqueKey)) return false;
                seenKeys.add(uniqueKey);
                return true;
            });

            if (filteredList.length > 0) {
                const formatted = filteredList.map((item, idx) => {
                    const id = String(item.customId || item.id || item._id || `LED-${String(idx + 1).padStart(3, "0")}`);
                    const name = item.name || item.fullname || "Lead";
                    const mobile = item.mobile || item.phone || item.recipientAddress || "";
                    const email = item.email ? String(item.email).toLowerCase().trim() : "";
                    const cat = String(item.category || "enquiry").toLowerCase().trim();
                    const leadTabType = cat === "manual" ? "Leads" : "Enquiry";
                    const initials = name
                        .split(" ")
                        .filter(Boolean)
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join("")
                        .toUpperCase() || "L";

                    return {
                        id,
                        _id: item._id || item.id || id,
                        name,
                        mobile,
                        phone: mobile,
                        email,
                        recipientAddress: activeChannel === "gmail" || activeChannel === "sms"
                            ? (email || mobile)
                            : (mobile || item.phone || email),
                        location: item.location || "",
                        severity: item.severity || "low",
                        category: cat,
                        type: leadTabType,
                        avatar: initials,
                        color: AVATAR_PALETTE[idx % AVATAR_PALETTE.length],
                        leadId: item._id || id,
                        userId: null,
                    };
                });
                setApiLeads(formatted);
                setSelectedUserIds((prev) => {
                    if (prev.length > 0) {
                        const valid = prev.filter((pid) => formatted.some((l) => l.id === pid));
                        if (valid.length > 0) return valid;
                    }
                    return formatted.map((l) => l.id);
                });
            } else {
                setApiLeads([]);
                setSelectedUserIds([]);
            }
        } catch (err) {
            console.warn("fetchCampaignLeads error in CampaignLayout:", err);
            setApiLeads([]);
            setSelectedUserIds([]);
        } finally {
            setLoadingLeads(false);
        }
    }, [activeChannel, effectiveIsAdmin, currentUser, userRole]);

    useEffect(() => {
        fetchCampaignLeads();
    }, [fetchCampaignLeads]);

    const handleChangeField = useCallback((field, val) => {
        setFormData((prev) => ({ ...prev, [field]: val }));
    }, []);

    const handleSelectTemplateCard = useCallback((tpl) => {
        setSelectedTemplateId(tpl.id);
        if (tpl.data) {
            setFormData((prev) => ({ ...prev, ...tpl.data }));
        } else {
            setFormData((prev) => ({
                ...prev,
                templateType: tpl.templateType || tpl.id || prev.templateType,
                header: tpl.header !== undefined ? tpl.header : prev.header,
                subject: tpl.subject !== undefined ? tpl.subject : prev.subject,
                body: tpl.body !== undefined ? tpl.body : prev.body,
                footer: tpl.footer !== undefined ? tpl.footer : prev.footer,
                buttonLabel: tpl.buttonLabel !== undefined ? tpl.buttonLabel : prev.buttonLabel,
                buttonType: tpl.buttonType || prev.buttonType,
                otpCode: tpl.otpCode || prev.otpCode,
            }));
            showToast(`Template "${tpl.name}" applied`, "success");
        }
    }, []);

    const filteredUsers = useMemo(() => {
        return apiLeads.filter((user) => {
            const matchesFilter = userFilter === "All" || user.type === userFilter;
            const q = userSearchQuery.trim().toLowerCase();
            const matchesSearch =
                !q ||
                user.name.toLowerCase().includes(q) ||
                (user.id && String(user.id).toLowerCase().includes(q)) ||
                (user.phone && String(user.phone).toLowerCase().includes(q)) ||
                (user.mobile && String(user.mobile).toLowerCase().includes(q)) ||
                (user.email && String(user.email).toLowerCase().includes(q)) ||
                (user.location && String(user.location).toLowerCase().includes(q));
            return matchesFilter && matchesSearch;
        });
    }, [apiLeads, userFilter, userSearchQuery]);

    const selectedUsers = useMemo(
        () => apiLeads.filter((u) => selectedUserIds.includes(u.id)),
        [apiLeads, selectedUserIds]
    );

    const allShownSelected = useMemo(
        () => filteredUsers.length > 0 && filteredUsers.every((u) => selectedUserIds.includes(u.id)),
        [filteredUsers, selectedUserIds]
    );

    const handleToggleSelectAll = useCallback(() => {
        if (allShownSelected) {
            const shownIds = new Set(filteredUsers.map((u) => u.id));
            setSelectedUserIds((prev) => prev.filter((id) => !shownIds.has(id)));
        } else {
            const shownIds = filteredUsers.map((u) => u.id);
            setSelectedUserIds((prev) => Array.from(new Set([...prev, ...shownIds])));
        }
    }, [allShownSelected, filteredUsers]);

    const handleToggleUser = useCallback((userId) => {
        setSelectedUserIds((prev) =>
            prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
        );
    }, []);

    const handleClearSelection = useCallback(() => {
        setSelectedUserIds([]);
    }, []);

    const handleSend = useCallback(async () => {
        if (!selectedUsers.length) {
            showToast("Please select at least one recipient user.", "warning");
            return;
        }
        setLocalIsSending(true);
        try {
            const recipients = selectedUsers.map((u) => ({
                name: u.name || "Lead",
                recipientAddress:
                    activeChannel === "gmail" || activeChannel === "sms"
                        ? u.email || u.mobile || u.phone || ""
                        : u.mobile || u.phone || "",
                mobile: u.mobile || u.phone || "",
                email: u.email || "",
                recipientType: "Lead",
                leadId: u.leadId || u._id || u.id,
                userId: null,
            }));

            const payload = {
                name: formData.campaignName || `${activeChannel.toUpperCase()} Campaign - ${new Date().toLocaleDateString()}`,
                campaignName: formData.campaignName,
                channel: activeChannel,
                templateType: formData.templateType || selectedTemplateId || "promotion",
                status: "in_progress",
                header: formData.header || "",
                subject: formData.subject || "",
                previewText: formData.previewText || "",
                body: formData.body || "",
                footer: formData.footer || "",
                bannerIncluded:
                    formData.bannerIncluded !== undefined
                        ? Boolean(formData.bannerIncluded)
                        : formData.templateType === "promotion",
                bannerType: formData.bannerType || "special_offer",
                bannerImageUrl: formData.bannerImageUrl || "",
                buttonLabel: formData.buttonLabel || (activeChannel === "gmail" ? "Shop now" : ""),
                buttonType: formData.buttonType || (activeChannel === "whatsapp" ? "reply" : "none"),
                buttonUrl: formData.buttonUrl || formData.shortUrl || "https://yourbrand.in/s/x7Qa",
                shortUrl: formData.shortUrl || "https://yourbrand.in/s/x7Qa",
                trackableShortLink: formData.shortUrl || "https://yourbrand.in/s/x7Qa",
                otpCode: formData.otpCode || "546372",
                securityNote: formData.securityNote || "",
                fromEmail: formData.fromEmail || "offers@yourbrand.in",
                fromNumber: formData.fromNumber || "",
                recipients,
            };

            const result = await dispatch(sendCampaign(payload)).unwrap();
            showToast(
                `Campaign "${result?.name || payload.name}" successfully sent to ${selectedUsers.length} user(s) via ${activeChannel.toUpperCase()}!`,
                "success"
            );
        } catch (err) {
            console.error("sendCampaign dispatch error:", err);
            showToast(
                typeof err === "string" ? err : err?.message || "Failed to dispatch campaign",
                "error"
            );
        } finally {
            setLocalIsSending(false);
        }
    }, [selectedUsers, formData, activeChannel, selectedTemplateId, dispatch]);

    const rightTabs = useMemo(() => [
        { name: "Preview", value: "preview" },
        { name: "Saved Templates", value: "templates", count: channelTemplates.length },
    ], [channelTemplates.length]);

    const currentType = formData.templateType || initialTemplateId;
    const charCount = (formData.body || "").length;
    const sampleUserName = selectedUsers[0]?.name?.split(" ")[0] || "there";
    const MockupComponent = CHANNEL_MOCKUPS[activeChannel] || WhatsappTemplateMockup;

    const previewNode = renderPreview
        ? renderPreview({ templateType: currentType, formData, sampleUserName })
        : (
            <MockupComponent
                templateType={currentType}
                formData={formData}
                sampleUserName={sampleUserName}
            />
        );

    if (!hasChannelAccess) return null;

    return (
        <Container
            version="v0"
            className="w-full flex overflow-hidden h-full"
            style={{ height: "calc(100vh - 60px)" }}
        >
            {/* ----------------- LEFT COLUMN: RECIPIENTS ----------------- */}
            <aside className="w-25 bordr overflow-auto h-full" style={{ height: "calc(100vh - 60px)" }}>
                <div className="sticky top-0 left-0 bg-white p-10 z-10">
                    <Fields
                        type="input"
                        icon="Search"
                        iconPosition="left"
                        placeholder="Search users..."
                        value={userSearchQuery}
                        onChange={(val) => setUserSearchQuery(val || "")}
                    />
                    <div className="flex items-center gap-8 mt-8">
                        {USER_FILTERS.map((f) => {
                            const isActive = userFilter === f;
                            return (
                                <button
                                    key={f}
                                    type="button"
                                    onClick={() => setUserFilter(f)}
                                    className="rounded-20 border-0 cursor-pointer mini-text font-500 transition-all"
                                    style={{
                                        padding: "4px 14px",
                                        backgroundColor: isActive ? "#1e293b" : "transparent",
                                        color: isActive ? "#ffffff" : "#475569",
                                        border: "none",
                                    }}
                                >
                                    {f}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="p-10">
                    <div className="flex items-center gap-8 mb-10 pb-8 bordb" style={{ borderColor: "#f1f5f9" }}>
                        <input
                            type="checkbox"
                            id="selectAllUsers"
                            checked={allShownSelected}
                            onChange={handleToggleSelectAll}
                            className="cursor-pointer"
                            style={{ width: "16px", height: "16px", accentColor: "#1e3a8a" }}
                        />
                        <label htmlFor="selectAllUsers" className="small-text text-dark font-500 cursor-pointer">
                            Select all shown
                        </label>
                    </div>

                    <div className="grid-cols-1 gap-6">
                        {loadingLeads && filteredUsers.length === 0 ? (
                            <div className="grid-cols-1 gap-6">
                                {[1, 2, 3, 4, 5].map((i) => (
                                    <div key={i} className="flex items-center gap-10 p-8 rounded-8 bg-forth animate-pulse">
                                        <div style={{ width: 16, height: 16, borderRadius: 4, backgroundColor: "#e2e8f0" }} />
                                        <div style={{ width: 28, height: 28, borderRadius: "50%", backgroundColor: "#e2e8f0" }} />
                                        <div style={{ flex: 1 }}>
                                            <div style={{ width: "60%", height: 10, borderRadius: 4, backgroundColor: "#e2e8f0", marginBottom: 6 }} />
                                            <div style={{ width: "40%", height: 8, borderRadius: 4, backgroundColor: "#f1f5f9" }} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            filteredUsers.map((user) => {
                                const isSelected = selectedUserIds.includes(user.id);
                                const contactInfo = activeChannel === "gmail"
                                    ? (user.email || user.mobile || user.phone || "—")
                                    : (user.mobile || user.phone || user.email || "—");

                                return (
                                    <div
                                        key={user.id}
                                        onClick={() => handleToggleUser(user.id)}
                                        className="flex items-center justify-between p-8 rounded-8 cursor-pointer transition-all"
                                        style={{ backgroundColor: isSelected ? "#f8fafc" : "#ffffff" }}
                                    >
                                        <div className="flex items-center gap-10 overflow-hidden">
                                            <input
                                                type="checkbox"
                                                checked={isSelected}
                                                onChange={() => handleToggleUser(user.id)}
                                                onClick={(e) => e.stopPropagation()}
                                                className="cursor-pointer flex-shrink-0"
                                                style={{ width: "16px", height: "16px", accentColor: "#1e3a8a" }}
                                            />
                                            <span
                                                className="rounded-full flex items-center justify-center mini-text font-600 flex-shrink-0"
                                                style={{ width: "28px", height: "28px", backgroundColor: `${user.color}18`, color: user.color }}
                                            >
                                                {user.avatar}
                                            </span>
                                            <div className="overflow-hidden">
                                                <p className="small-text font-500 text-dark truncate">{user.name}</p>
                                                <p className="mini-text text-gray truncate" style={{ fontSize: "11px" }}>{contactInfo}</p>
                                            </div>
                                        </div>
                                        <span
                                            className="mini-text font-500 rounded-4 flex-shrink-0"
                                            style={{
                                                fontSize: "10px",
                                                padding: "2px 6px",
                                                backgroundColor: user.type === "Enquiry" ? "#eff6ff" : "#f0fdf4",
                                                color: user.type === "Enquiry" ? "#1d4ed8" : "#15803d",
                                            }}
                                        >
                                            {user.type}
                                        </span>
                                    </div>
                                );
                            })
                        )}

                        {!loadingLeads && filteredUsers.length === 0 && (
                            <p className="mini-text text-gray text-center py-20">
                                {userFilter === "Enquiry" ? "No enquiries found" : "No leads found"}
                            </p>
                        )}
                    </div>
                </div>
            </aside>

            {/* ----------------- MIDDLE COLUMN: CHANNEL COMPOSER ----------------- */}
            <div className="w-45 bg-forth overflow-auto h-full" style={{ height: "calc(100vh - 60px)" }}>
                <div className="flex flex-column justify-between w-full" style={{ minHeight: "100%" }}>
                    {/* Fixed Top Header with View Switcher */}
                    <div className="bg-white bordb p-10 px-14 sticky top-0 left-0 z-10 flex items-center justify-between">
                        <div>
                            <div className="flex items-center gap-8">
                                <h5 className="mid-text capitalize text-dark font-600">{title}</h5>
                                {headerBadge && (
                                    <span
                                        className="px-6 py-2 rounded-4 mini-text font-600"
                                        style={{ backgroundColor: "#ecfdf5", color: "#047857", border: "1px solid #a7f3d0", fontSize: "10px" }}
                                    >
                                        {headerBadge}
                                    </span>
                                )}
                            </div>
                            <p className="mini-text text-gray mt-2" style={{ fontSize: "11px" }}>{subtitle}</p>
                        </div>

                        <div className="flex items-center p-2 rounded-8" style={{ backgroundColor: "#f1f5f9" }}>
                            <button
                                type="button"
                                onClick={() => setActiveView("form")}
                                className="px-10 py-4 rounded-6 mini-text font-600 border-0 cursor-pointer transition-all"
                                style={{
                                    backgroundColor: activeView === "form" ? "#ffffff" : "transparent",
                                    color: activeView === "form" ? "#0f172a" : "#64748b",
                                    boxShadow: activeView === "form" ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
                                }}
                            >
                                ✏️ Fields
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveView("preview")}
                                className="px-10 py-4 rounded-6 mini-text font-600 border-0 cursor-pointer transition-all"
                                style={{
                                    backgroundColor: activeView === "preview" ? "#ffffff" : "transparent",
                                    color: activeView === "preview" ? "#0f172a" : "#64748b",
                                    boxShadow: activeView === "preview" ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
                                }}
                            >
                                {previewTabLabel}
                            </button>
                        </div>
                    </div>

                    {/* Main Content Area */}
                    <div className="p-14 flex-1 overflow-auto" style={{ minHeight: "calc(100vh - 165px)" }}>
                        {templates.length > 0 && (
                            <div className="mb-14">
                                <label className="mini-text font-600 text-gray uppercase block mb-8" style={{ fontSize: "10.5px", letterSpacing: "0.5px" }}>
                                    {templateSectionLabel}
                                </label>
                                <div className="grid grid-cols-3 gap-10">
                                    {templates.map((tpl) => {
                                        const isSelected = currentType === tpl.id;
                                        return (
                                            <div
                                                key={tpl.id}
                                                onClick={() => handleSelectTemplateCard(tpl)}
                                                className="p-10 rounded-10 cursor-pointer transition-all relative flex flex-column justify-between bg-white"
                                                style={{
                                                    border: isSelected ? `2px solid ${accentColor}` : "1px solid #e2e8f0",
                                                    boxShadow: isSelected ? "0 4px 12px rgba(15, 23, 42, 0.08)" : "0 1px 2px rgba(0,0,0,0.03)",
                                                    backgroundColor: isSelected ? accentBg : "#ffffff",
                                                }}
                                            >
                                                <div>
                                                    <div className="flex items-center justify-between mb-4">
                                                        <span style={{ fontSize: "18px" }}>{tpl.icon}</span>
                                                        <span
                                                            className="mini-text font-700 px-6 py-1 rounded-4"
                                                            style={{
                                                                fontSize: "10px",
                                                                backgroundColor: isSelected ? accentColor : "#f1f5f9",
                                                                color: isSelected ? "#ffffff" : "#475569",
                                                            }}
                                                        >
                                                            {tpl.tag}
                                                        </span>
                                                    </div>
                                                    <p className="small-text font-700 text-dark" style={{ fontSize: "13px", color: isSelected ? accentColor : "#0f172a" }}>
                                                        {tpl.name}
                                                    </p>
                                                    <p className="mini-text text-gray mt-2" style={{ fontSize: "11px", lineHeight: "1.3" }}>
                                                        {tpl.description}
                                                    </p>
                                                </div>

                                                <div className="mt-8 pt-6 bordh flex items-center justify-between">
                                                    <span className="mini-text font-600" style={{ fontSize: "10.5px", color: isSelected ? accentColor : "#94a3b8" }}>
                                                        {isSelected ? "✓ Active Template" : "Click to use"}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {activeView === "form" && (
                            <div className="grid-cols-1 gap-12">
                                <Fields
                                    type="input"
                                    label="Campaign name"
                                    value={formData.campaignName || ""}
                                    onChange={(val) => handleChangeField("campaignName", val)}
                                    placeholder="Festive offer - November"
                                />

                                <SendingToChips selectedUsers={selectedUsers} />

                                {renderCommonFields?.({ formData, onChangeField: handleChangeField, currentType })}
                                {renderTemplateFields?.({ templateType: currentType, formData, onChangeField: handleChangeField })}
                            </div>
                        )}

                        {activeView === "preview" && (
                            <div className="flex flex-column items-center py-4">
                                {previewBanner}
                                <div style={{ maxWidth: activeChannel === "gmail" ? "500px" : "420px", width: "100%" }}>
                                    {previewNode}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Fixed Bottom Action Bar */}
                    <div className="flex items-center justify-between bg-white bordh p-10 px-14 sticky bottom-0 left-0 z-10">
                        <div>
                            <p className="mini-text text-gray font-500">
                                {footerMeta ? footerMeta(charCount) : `${charCount} characters`}
                            </p>
                            {footerSubtext && (
                                <span className="mini-text text-muted" style={{ fontSize: "10.5px" }}>
                                    {footerSubtext}
                                </span>
                            )}
                        </div>

                        <div className="flex items-center gap-6">
                            <Button
                                text="Clear selection"
                                bg="tertiary"
                                variant="outline"
                                color="dark"
                                version="v2"
                                onClick={handleClearSelection}
                            />
                            <Button
                                text={
                                    isSending
                                        ? "Sending..."
                                        : selectedUsers.length > 0
                                            ? `Send to ${selectedUsers.length} Users`
                                            : "Send to Users"
                                }
                                bg="primary"
                                color="white"
                                version="v2"
                                icon={isSending ? "" : "Send"}
                                onClick={handleSend}
                                disabled={selectedUsers.length === 0 || isSending}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* ----------------- RIGHT COLUMN: TEMPLATES & PREVIEW ----------------- */}
            <aside className="w-30 bordl overflow-auto h-full flex flex-column bg-white" style={{ height: "calc(100vh - 60px)" }}>
                <div className="sticky top-0 bg-white z-10 px-14 pt-10 bordb">
                    <Tab tabs={rightTabs} activeTab={rightTab} onChange={setRightTab} version="v1" />
                </div>

                <div className="p-14 flex-1 overflow-auto">
                    {rightTab === "preview" && previewNode}

                    {rightTab === "templates" && (
                        <div className="grid-cols-1 gap-8">
                            {channelTemplates.map((tpl) => {
                                const isSelected = selectedTemplateId === tpl.id;
                                return (
                                    <div
                                        key={tpl.id}
                                        onClick={() => handleSelectTemplateCard(tpl)}
                                        className="flex items-center gap-10 p-12 rounded-8 cursor-pointer transition-all border-tertiary"
                                        style={{
                                            background: isSelected ? "var(--forth)" : "var(--white)",
                                            border: isSelected ? "1px solid var(--primary)" : "1px solid var(--tertiary)",
                                        }}
                                    >
                                        <TemplateFolderIcon size={46} />
                                        <div className="overflow-hidden flex-1">
                                            <div className="flex items-center justify-between">
                                                <h5 className="headmini-text font-600 text-dark">{tpl.name}</h5>
                                                {isSelected && (
                                                    <span className="mini-text font-600 text-primary bg-light-primary px-6 py-2 rounded-5">
                                                        In use
                                                    </span>
                                                )}
                                            </div>
                                            <p className="mini-text text-gray font-400 mt-2">{tpl.description}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </aside>
        </Container>
    );
});

CampaignLayout.displayName = "CampaignLayout";
export default CampaignLayout;
