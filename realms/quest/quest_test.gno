package quest

import (
	"strings"
	"testing"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"

	"gno.land/r/realmsquare/members"
)

var (
	alice    = testutils.TestAddress("alice")
	stranger = testutils.TestAddress("stranger")
)

const blocksPerDay = 86400 / 5 // test chain: 5 seconds per block

func TestCheckIn(cur realm, t *testing.T) {
	testing.SetRealm(testing.NewUserRealm(stranger))
	uassert.AbortsWithMessage(t, cur, "register first / 먼저 회원 등록을 해 주세요", func() {
		CheckIn(cross(cur))
	})

	testing.SetRealm(testing.NewUserRealm(alice))
	members.Register(cross(cur), "앨리스", "alice-000001")
	uassert.Equal(t, 1, CheckIn(cross(cur)))
	uassert.AbortsWithMessage(t, cur, "already checked in today / 오늘은 이미 출석했습니다", func() {
		CheckIn(cross(cur))
	})

	testing.SkipHeights(blocksPerDay)
	uassert.Equal(t, 2, CheckIn(cross(cur)))

	testing.SkipHeights(blocksPerDay * 3) // miss two days
	uassert.Equal(t, 1, CheckIn(cross(cur)))
	c, b, total := StreakOf(alice)
	uassert.Equal(t, 1, c)
	uassert.Equal(t, 2, b)
	uassert.Equal(t, 3, total)
	uassert.Equal(t, 3, CheckInsBetween(alice, Today()-10, Today()))
	uassert.Equal(t, 1, CheckInsBetween(alice, Today(), Today()))
	uassert.Equal(t, 0, CheckInsBetween(stranger, 0, Today()))

	out := Render("")
	uassert.True(t, strings.Contains(out, "앨리스"))
	uassert.True(t, strings.Contains(out, "🥇"))
}

func TestQuests(cur realm, t *testing.T) {
	admin := testutils.TestAddress("admin")
	admins.Set(admin.String(), true) // on chain the deployer is the first admin
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsWithMessage(t, cur, "admin only / 관리자만 할 수 있습니다", func() {
		AddQuest(cross(cur), "first-swap", "첫 스왑", "First swap")
	})

	testing.SetRealm(testing.NewUserRealm(admin))
	AddQuest(cross(cur), "first-swap", "GnoSwap 첫 스왑", "First GnoSwap swap")

	testing.SetRealm(testing.NewUserRealm(alice))
	Claim(cross(cur), "first-swap")
	uassert.Equal(t, "pending", QuestStatus("first-swap", alice))

	testing.SetRealm(testing.NewUserRealm(admin))
	Confirm(cross(cur), "first-swap", alice)
	uassert.Equal(t, "done", QuestStatus("first-swap", alice))
	uassert.True(t, strings.Contains(Render(""), "완료 1명"))
}
