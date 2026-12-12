package meetup

import (
	"strings"
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"

	"gno.land/r/realmsquare/members"
)

var (
	admin = testutils.TestAddress("admin")
	alice = testutils.TestAddress("alice")
	bob   = testutils.TestAddress("bob")
)

func TestMeetup(cur realm, t *testing.T) {
	admins.Set(admin.String(), true) // on chain the deployer is the first admin

	testing.SetRealm(testing.NewUserRealm(admin))
	id := CreateEvent(cross(cur), "서울 팬 밋업 #1", "성수동", "2026-12-20 19:00 KST", HashCode("GNO-AAAA")+","+HashCode("gno-bbbb"))
	uassert.Equal(t, 2, CodesLeft(id))

	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsWithMessage(t, cur, "register first / 먼저 회원 등록을 해 주세요", func() { Attend(cross(cur), id, "GNO-AAAA") })
	members.Register(cross(cur), "alice", "alice-000001")
	uassert.AbortsWithMessage(t, cur, "wrong code / 코드가 올바르지 않습니다", func() { Attend(cross(cur), id, "NOPE") })
	uassert.Equal(t, 1, Attend(cross(cur), id, " gno-aaaa ")) // case and spaces ignored
	uassert.AbortsWithMessage(t, cur, "already attended / 이미 참석 확인되었습니다", func() { Attend(cross(cur), id, "GNO-BBBB") })

	testing.SetRealm(testing.NewUserRealm(bob))
	members.Register(cross(cur), "bob", "bob-0000001")
	uassert.AbortsWithMessage(t, cur, "code already used / 이미 사용된 코드입니다", func() { Attend(cross(cur), id, "GNO-AAAA") })
	uassert.Equal(t, 2, Attend(cross(cur), id, "GNO-BBBB"))
	uassert.Equal(t, 0, CodesLeft(id))
	uassert.Equal(t, "1", BadgesOf(bob))

	testing.SetRealm(testing.NewUserRealm(admin))
	SetOpen(cross(cur), id, false)
	AddCodes(cross(cur), id, HashCode("GNO-CCCC"))
	testing.SetRealm(testing.NewUserRealm(admin))
	members.Register(cross(cur), "운영자", "admin-000001")
	uassert.AbortsWithMessage(t, cur, "check-in closed / 체크인이 마감되었습니다", func() { Attend(cross(cur), id, "GNO-CCCC") })

	uassert.True(t, strings.Contains(Render("e/1"), "🎫 #2 bob"))
	uassert.True(t, strings.Contains(Render("u/"+alice.String()), "서울 팬 밋업 #1"))
	uassert.True(t, strings.Contains(Render(""), "공식 행사가 아닌 팬 모임"))
}
