import { Award, Building2, CheckCircle2, PhoneCall, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';

interface VerificationBadgeProps {
  mobileVerified?: boolean;
  identityVerified?: boolean;
  skillVerified?: boolean;
  businessVerified?: boolean;
  compact?: boolean;
}

export function VerificationBadge({
  mobileVerified,
  identityVerified,
  skillVerified,
  businessVerified,
  compact = false,
}: VerificationBadgeProps) {
  if (compact) {
    if (identityVerified) {
      return (
        <Badge variant="blue" title="Identity document reviewed by WorkSetu (not a background check)">
          <ShieldCheck className="h-3.5 w-3.5" />
          ID Verified
        </Badge>
      );
    }
    if (skillVerified) {
      return (
        <Badge variant="green" title="Skill certificate verified">
          <Award className="h-3.5 w-3.5" />
          Skill Verified
        </Badge>
      );
    }
    if (businessVerified) {
      return (
        <Badge variant="blue">
          <Building2 className="h-3.5 w-3.5" />
          Business Verified
        </Badge>
      );
    }
    if (mobileVerified) {
      return (
        <Badge variant="gray">
          <PhoneCall className="h-3 w-3" />
          Mobile Verified
        </Badge>
      );
    }
    return null;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {mobileVerified && (
        <Badge variant="gray">
          <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" />
          Mobile Verified
        </Badge>
      )}
      {identityVerified && (
        <Badge variant="blue">
          <ShieldCheck className="h-3.5 w-3.5" />
          Identity Verified
        </Badge>
      )}
      {skillVerified && (
        <Badge variant="green">
          <Award className="h-3.5 w-3.5" />
          Skill Verified
        </Badge>
      )}
      {businessVerified && (
        <Badge variant="blue">
          <Building2 className="h-3.5 w-3.5" />
          Business Verified
        </Badge>
      )}
    </div>
  );
}
