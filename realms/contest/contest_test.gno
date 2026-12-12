package contest

import (
	"strings"
	"testing"
	"time"

	"gno.land/p/nt/testutils/v0"
	"gno.land/p/nt/uassert/v0"

	"gno.land/r/realmsquare/members"
)

var (
	admin = testutils.TestAddress("admin")
	alice = testutils.TestAddress("alice")
	bob   = testutils.TestAddress("bob")
	carol = testutils.TestAddress("carol")
	eve   = testutils.TestAddress("eve")
)

func TestContestFlow(cur realm, t *testing.T) {
	admins.Set(admin.String(), true) // on chain the deployer is the first admin
	now := time.Now().Unix()

	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsWithMessage(t, cur, "admin only / 관리자만 할 수 있습니다", func() {
		Create(cross(cur), "x", "", now, now+100)
	})

	testing.SetRealm(testing.NewUserRealm(admin))
	id := Create(cross(cur), "12월 온체인 활동 대회", "활동일 수 + 사용 realm 수 + 순거래량(하루 상한)", now, now+7*86400)
	uassert.Equal(t, 1, id)
	uassert.True(t, strings.Contains(Render("c/1"), "보상 미정"))

	// non-member cannot join
	testing.SetRealm(testing.NewUserRealm(eve))
	uassert.AbortsWithMessage(t, cur, "register first / 먼저 회원 등록을 해 주세요", func() { Join(cross(cur), id) })

	for i, a := range []address{alice, bob, carol} {
		testing.SetRealm(testing.NewUserRealm(a))
		members.Register(cross(cur), []string{"alice", "bob", "carol"}[i], "nonce-00000"+string(rune('1'+i)))
		Join(cross(cur), id)
	}
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsWithMessage(t, cur, "already joined / 이미 참가했습니다", func() { Join(cross(cur), id) })
	uassert.True(t, IsParticipant(id, alice))

	// carol leaves, then rejoins
	testing.SetRealm(testing.NewUserRealm(carol))
	Leave(cross(cur), id)
	uassert.False(t, IsParticipant(id, carol))
	Join(cross(cur), id)

	// paused contest blocks joins
	testing.SetRealm(testing.NewUserRealm(admin))
	SetStatus(cross(cur), id, StatusPaused)
	testing.SetRealm(testing.NewUserRealm(eve))
	members.Register(cross(cur), "eve", "nonce-000009")
	uassert.AbortsWithMessage(t, cur, "contest paused / 대회가 보류 중입니다", func() { Join(cross(cur), id) })

	// admin excludes bob, ends and publishes
	testing.SetRealm(testing.NewUserRealm(admin))
	SetStatus(cross(cur), id, StatusLive)
	Exclude(cross(cur), id, bob, "자전거래 의심")
	uassert.AbortsWithMessage(t, cur, "end the contest first / 대회를 먼저 종료해 주세요", func() {
		PublishResult(cross(cur), id, alice.String()+":10")
	})
	SetStatus(cross(cur), id, StatusEnded)
	uassert.AbortsWithMessage(t, cur, "excluded participant: "+bob.String(), func() {
		PublishResult(cross(cur), id, bob.String()+":99")
	})
	uassert.AbortsWithMessage(t, cur, "not a participant: "+eve.String(), func() {
		PublishResult(cross(cur), id, eve.String()+":99")
	})
	PublishResult(cross(cur), id, alice.String()+":42.5,"+carol.String()+":17")
	uassert.Equal(t, StatusFinal, StatusOf(id))
	uassert.AbortsWithMessage(t, cur, "result already final / 결과가 확정된 대회입니다", func() {
		SetStatus(cross(cur), id, StatusLive)
	})

	out := Render("c/1")
	uassert.True(t, strings.Contains(out, "🥇 1 | alice"))
	uassert.True(t, strings.Contains(out, "🥈 2 | carol"))
	uassert.True(t, strings.Contains(Render(""), "결과 확정"))
}

func TestJoinAfterEnd(cur realm, t *testing.T) {
	testing.SetRealm(testing.NewUserRealm(admin))
	now := time.Now().Unix()
	id := Create(cross(cur), "짧은 대회", "", now, now+60)
	testing.SkipHeights(100) // 500 seconds later
	testing.SetRealm(testing.NewUserRealm(alice))
	uassert.AbortsWithMessage(t, cur, "contest ended / 종료된 대회입니다", func() { Join(cross(cur), id) })
	uassert.Equal(t, "", ParticipantsPage(id, 0, 10))
}
