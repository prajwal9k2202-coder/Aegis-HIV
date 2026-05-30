import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Share2, Copy, Check } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

interface ShareResultsProps {
  riskLevel: "low" | "moderate" | "high";
  recommendation: string;
}

export default function ShareResults({
  riskLevel,
  recommendation,
}: ShareResultsProps) {
  const [personalMessage, setPersonalMessage] = useState("");
  const [copied, setCopied] = useState(false);

  const generateShareMessage = () => {
    const riskLevelText =
      riskLevel === "low"
        ? "low risk"
        : riskLevel === "moderate"
          ? "moderate risk"
          : "high risk";

    const baseMessage = `I just completed an anonymous HIV risk assessment. My result indicates ${riskLevelText}. ${personalMessage ? `\n\n"${personalMessage}"` : ""}

Learn more and get tested: [Platform URL]`;

    return baseMessage;
  };

  const shareMessage = generateShareMessage();

  const handleTwitterShare = () => {
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareMessage)}&hashtags=HIVAwareness,GetTested`;
    window.open(twitterUrl, "_blank", "width=550,height=420");
    toast.success("Opening Twitter...");
  };

  const handleFacebookShare = () => {
    const facebookUrl = `https://www.facebook.com/sharer/sharer.php?quote=${encodeURIComponent(shareMessage)}`;
    window.open(facebookUrl, "_blank", "width=550,height=420");
    toast.success("Opening Facebook...");
  };

  const handleWhatsAppShare = () => {
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`;
    window.open(whatsappUrl, "_blank");
    toast.success("Opening WhatsApp...");
  };

  const handleCopyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareMessage);
      setCopied(true);
      toast.success("Message copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error("Failed to copy message");
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Share2 className="h-4 w-4" />
          Share Results
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Share Your Results Anonymously</DialogTitle>
          <DialogDescription>
            Help raise awareness by sharing your assessment results. Your personal information is never shared.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Personal Message Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Add a Personal Message (Optional)
            </label>
            <Textarea
              placeholder="Share your thoughts or encourage others to get tested..."
              value={personalMessage}
              onChange={(e) => setPersonalMessage(e.target.value)}
              className="min-h-24 resize-none"
              maxLength={280}
            />
            <p className="text-xs text-muted-foreground">
              {personalMessage.length}/280 characters
            </p>
          </div>

          {/* Preview */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              Preview
            </label>
            <div className="rounded-lg bg-muted p-4 text-sm text-foreground max-h-32 overflow-y-auto">
              {shareMessage}
            </div>
          </div>

          {/* Share Buttons */}
          <div className="space-y-3">
            <p className="text-sm font-medium text-foreground">
              Share on Social Media
            </p>
            <div className="grid grid-cols-3 gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleTwitterShare}
                className="gap-2"
              >
                <span>𝕏</span>
                <span className="hidden sm:inline">Twitter</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleFacebookShare}
                className="gap-2"
              >
                <span>f</span>
                <span className="hidden sm:inline">Facebook</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleWhatsAppShare}
                className="gap-2"
              >
                <span>💬</span>
                <span className="hidden sm:inline">WhatsApp</span>
              </Button>
            </div>
          </div>

          {/* Copy Button */}
          <Button
            onClick={handleCopyToClipboard}
            className="w-full gap-2"
            variant="secondary"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Copy Message
              </>
            )}
          </Button>

          {/* Privacy Notice */}
          <div className="rounded-lg bg-accent/5 border border-accent/20 p-3">
            <p className="text-xs text-muted-foreground">
              <strong>Privacy:</strong> Your personal information is never shared. Only your risk level and recommendations are included in the shared message.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
