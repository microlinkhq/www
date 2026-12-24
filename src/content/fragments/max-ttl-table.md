import { PLANS } from 'helpers/pro-plans'
import { FREE_PLAN_MAX_TTL_DAYS } from 'helpers/plan-timeouts'

| Plan | Maximum `ttl` |
|------|---------------|
| Free | {FREE_PLAN_MAX_TTL_DAYS} days |
| {PLANS[0].name} | {PLANS[0].maxTtlDays} days |
| {PLANS[1].name} | {PLANS[1].maxTtlDays} days |
| {PLANS[2].name} | {PLANS[2].maxTtlDays} days |
| {PLANS[3].name} | {PLANS[3].maxTtlDays} days |
| {PLANS[4].name} | {PLANS[4].maxTtlDays} days |
| Enterprise | Custom |
