"use client";

import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin } from "lucide-react";
import { getFileUrl } from "@/lib/utils/get-file-url";
import type { InstitutionMember } from "shared/src/types";

interface MemberCardProps {
  member: InstitutionMember;
}

export function MemberCard({ member }: MemberCardProps) {
  return (
    <Link href={`/profile/${member.user_id}`}>
      <Card className="transition-colors hover:bg-accent/50">
        <CardContent className="flex items-start gap-3 pt-4">
          <Avatar className="h-12 w-12 shrink-0">
            <AvatarImage src={getFileUrl(member.profile_picture)} />
            <AvatarFallback>
              {member.full_name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="truncate text-sm font-semibold">{member.full_name}</p>
              <Badge variant="secondary" className="shrink-0 text-xs">
                {member.role}
              </Badge>
            </div>
            {(member.department || member.program) && (
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                {[member.department, member.program].filter(Boolean).join(" · ")}
              </p>
            )}
            {member.bio && (
              <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                {member.bio}
              </p>
            )}
            {member.location && (
              <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3" />
                {member.location}
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
