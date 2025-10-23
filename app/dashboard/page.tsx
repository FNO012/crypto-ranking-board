import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LogoutButton } from "@/components/logout-button";

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="container mx-auto p-8">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold">대시보드</h1>
        <LogoutButton />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>사용자 정보</CardTitle>
            <CardDescription>현재 로그인된 사용자 정보입니다.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <span className="font-semibold">이름:</span>{" "}
              {user.name || "설정되지 않음"}
            </div>
            <div>
              <span className="font-semibold">이메일:</span> {user.email}
            </div>
            <div>
              <span className="font-semibold">ID:</span> {user.id}
            </div>
            <div>
              <span className="font-semibold">가입일:</span>{" "}
              {new Date(user.createdAt).toLocaleDateString("ko-KR")}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>인증 상태</CardTitle>
            <CardDescription>현재 인증 상태를 확인할 수 있습니다.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-green-500" />
              <span>로그인 상태</span>
            </div>
            <p className="text-sm text-muted-foreground">
              인증이 성공적으로 완료되었습니다. 이 페이지는 미들웨어에 의해 보호되고 있으며,
              로그인하지 않은 사용자는 접근할 수 없습니다.
            </p>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>빠른 링크</CardTitle>
            <CardDescription>주요 페이지로 이동할 수 있습니다.</CardDescription>
          </CardHeader>
          <CardContent className="flex gap-4">
            <Button asChild variant="outline">
              <Link href="/">홈으로</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/profile">프로필 설정</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
