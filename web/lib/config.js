// 설정은 전부 환경변수(서버 Secret)에서 읽는다. 브라우저로는 공개해도 되는 값만 내보낸다.
const env = process.env

// 배포할 때 렐름은 gno.land/r/<배포 지갑 주소>/realmsquare/... 에 올라간다.
// 주소를 아직 모르면 자리표시 그대로 두고, 화면에는 "배포 전"으로 표시한다.
const NAMESPACE = env.GNO_NAMESPACE || ''
const realmBase = NAMESPACE ? `gno.land/r/${NAMESPACE}/realmsquare` : ''

const config = {
  port: Number(env.PORT || 8080),
  dbPath: env.DB_PATH || './data/realmsquare.db',
  appSecret: env.APP_SECRET || '', // 로그인 토큰 서명용. 필수.
  adminUsers: (env.ADMIN_USERS || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean),
  activity: {
    // 대회·출석 활동 네트워크: 테스트넷 Onyx (사용자 결정 2026-12-12)
    chainId: env.ACTIVITY_CHAIN_ID || 'onyx-1',
    rpc: env.ACTIVITY_RPC || 'https://rpc.onyx.testnets.gno.land:443',
    indexer: env.ACTIVITY_INDEXER || '', // 비어 있으면 대회 자동 집계는 "미연결"
    web: env.ACTIVITY_WEB || 'https://latest.testnets.gno.land',
  },
  mainnet: {
    rpc: env.MAINNET_RPC || 'https://rpc.gno.land:443',
    indexer: env.MAINNET_INDEXER || 'https://indexer.gno.land/graphql/query',
  },
  realms: realmBase
    ? {
        members: `${realmBase}/members`,
        quest: `${realmBase}/quest`,
        contest: `${realmBase}/contest`,
        meetup: `${realmBase}/meetup`,
      }
    : null,
  siteName: 'Realm Square',
}

function publicConfig() {
  return {
    siteName: config.siteName,
    chainId: config.activity.chainId,
    rpc: config.activity.rpc,
    web: config.activity.web,
    realms: config.realms,
    deployed: !!config.realms,
  }
}

module.exports = { config, publicConfig }
