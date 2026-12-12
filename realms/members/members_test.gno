package members

import (
	"strings"
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"
)

var (
	alice = testutils.TestAddress("alice")
	bob   = testutils.TestAddress("bob")
)

func TestRegister(cur realm, t *testing.T) {
	testing.SetRealm(testing.NewUserRealm(alice))
	n := Register(cross(cur), "앨리스", "abc-123456")
	uassert.Equal(t, 1, n)
	uassert.True(t, IsMember(alice))
	uassert.Equal(t, "앨리스", Nickname(alice))
	uassert.Equal(t, "abc-123456", NonceOf(alice))

	uassert.AbortsWithMessage(t, cur, "already registered / 이미 가입한 주소입니다", func() {
		Register(cross(cur), "other", "zzz-999999")
	})

	testing.SetRealm(testing.NewUserRealm(bob))
	uassert.AbortsWithMessage(t, cur, "nickname taken / 이미 사용 중인 닉네임입니다", func() {
		Register(cross(cur), "앨리스", "bob-111111")
	})
	uassert.AbortsWithMessage(t, cur, "phrase already used / 이미 사용된 인증 문구입니다", func() {
		Register(cross(cur), "bob", "abc-123456")
	})
	uassert.AbortsWithMessage(t, cur, "nickname has forbidden characters / 닉네임에 쓸 수 없는 문자가 있습니다", func() {
		Register(cross(cur), "[evil](x)", "bob-111111")
	})
	uassert.Equal(t, 2, Register(cross(cur), "bob", "bob-111111"))
	uassert.Equal(t, 2, Count())
}

func TestUpdateProfile(cur realm, t *testing.T) {
	testing.SetRealm(testing.NewUserRealm(bob))
	UpdateProfile(cross(cur), "밥아저씨", "@bob_kr")
	uassert.Equal(t, "밥아저씨", Nickname(bob))

	out := Render("")
	uassert.True(t, strings.Contains(out, "밥아저씨"))
	uassert.True(t, strings.Contains(out, "비공식 팬 커뮤니티"))
	uassert.True(t, strings.Contains(Render("u/"+bob.String()), "@bob_kr"))
}

func TestAdmin(cur realm, t *testing.T) {
	testing.SetRealm(testing.NewUserRealm(bob))
	uassert.AbortsWithMessage(t, cur, "admin only / 관리자만 할 수 있습니다", func() {
		AddAdmin(cross(cur), bob)
	})
}
