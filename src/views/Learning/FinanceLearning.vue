<!-- 理财学习子页面 -->

<template>
  <div class="page-finance">
    <div class="section-header">
      <div class="title-row">
        <h2>理财学习</h2>
        <button class="back-btn" @click="$router.push('/learning')">
          <img src="@/assets/images/fanhui.svg" class="back-icon" alt="返回" />
          <span class="back-text">返回总览</span>
        </button>
      </div>
      <div class="divider"></div>
    </div>

    <div class="modules-grid">
      <div class="module-card">
        <div class="card-title">记账与预算</div>
        <div class="card-desc">收支记录、月度预算与消费分析</div>
      </div>
      <div class="module-card">
        <div class="card-title">储蓄与应急金</div>
        <div class="card-desc">应急备用金规划与储蓄习惯养成</div>
      </div>
      <div class="module-card">
        <div class="card-title">基金投资</div>
        <div class="card-desc">货币基金、指数基金与定投策略</div>
      </div>
      <div class="module-card">
        <div class="card-title">保险规划</div>
        <div class="card-desc">医疗、意外与重疾保障配置思路</div>
      </div>
      <div class="module-card">
        <div class="card-title">股票与债券</div>
        <div class="card-desc">资产配置、风险与收益基础认知</div>
      </div>
      <div class="module-card">
        <div class="card-title">长期理财规划</div>
        <div class="card-desc">养老、教育与复利增长的长期安排</div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'FinanceLearning'
}
</script>

<style scoped>
.page-finance {
  width: 100%;
  box-sizing: border-box;
}

.title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.section-header h2 {
  color: var(--c-text-title);
  font-size: 28px;
  font-weight: 700;
  letter-spacing: 0;
  margin: 0;
  font-family: 'MotivaSans', 'AlibabaPuHuiTi', sans-serif;
}
.divider { height: 2px; background: var(--c-border-strong); margin: 12px 0 20px 0; }

.modules-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 20px;
}

.module-card {
  background: var(--c-bg-l2);
  border: 1px solid var(--c-border-default);
  box-shadow: 0 4px 15px var(--c-shadow-medium);
  border-radius: 10px;
  padding: 16px;
  color: var(--c-text-nav);
  transition: transform 0.2s, box-shadow 0.2s;
  cursor: pointer;
}
.module-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.45);
}

.card-title {
  color: var(--c-text-title);
  font-size: 16px;
  font-weight: 400;
  margin-bottom: 8px;
}
.card-desc {
  font-size: 14px;
}

@media (max-width: 768px) {
  .modules-grid { grid-template-columns: 1fr; gap: 16px; }
}
</style>
