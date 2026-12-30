// 展示层只接收比例。每组占比使用同一个分母，月收益率单独展示。
function breakdown (title, key, labels) {
  return { title, metrics: labels.map((label, i) => ({ label, read: row => row[key][i] })) }
}

const pay = breakdown('工资构成', 'pay', ['基本工资', '绩效', '奖金', '津贴补助'])
const spending = breakdown('消费构成', 'spending', ['居住', '餐饮', '购物', '交通', '其他'])
const side = breakdown('副业收入构成', 'side', ['利息', '分红', '已实现价差', '其他副业'])
const benefits = breakdown('个人扣缴构成', 'benefits', ['住房公积金', '养老保险', '医疗保险', '失业保险'])
const assets = breakdown('资产配置', 'assets', ['现金及存款', '基金', '股票', '其他资产'])
const savings = { label: '储蓄率', read: row => row.saving }
const investment = { label: '投资月收益率', read: row => row.returns }
const salary = { label: '工资收入占比', read: row => row.salary }
const secondary = { label: '副业收入占比', read: row => row.secondary }
const headline = [savings, { label: '消费率', read: row => row.expense }, investment, secondary]

export const sections = [
  {
    name: '财务总览', metrics: headline, mix: spending,
    note: '储蓄率和消费率以当月到手总收入为基数。投资月收益率单独展示，不计入收入占比。'
  },
  {
    name: '工作收入', metrics: [salary, ...pay.metrics], mix: pay,
    note: '工资收入占比按实发工资占到手总收入计算。工资构成展示各项应发收入占税前工资的比例。'
  },
  {
    name: '副业与投资', metrics: [investment, secondary, ...side.metrics], mix: side,
    note: '副业收入按当月已到账收益统计，不含投入本金与持仓浮动盈亏。投资月收益率为独立指标。'
  },
  {
    name: '消费分析', metrics: spending.metrics, mix: spending,
    note: '各项消费占当月消费总额的比例。账户间转账和投资本金不计为消费。'
  },
  {
    name: '五险一金', metrics: benefits.metrics, mix: benefits,
    note: '仅展示个人扣缴合计的构成，示例不含单位缴纳部分。图中占比不是工资缴费费率。'
  },
  {
    name: '资产配置', metrics: assets.metrics, mix: assets,
    note: '按月末各类资产占总资产的比例展示，资产配置的变化不等同于投资收益。'
  },
  {
    name: '年度报告', annual: true, metrics: headline, mix: assets,
    note: '年度卡片展示各月比例的算术平均值，投资月收益率的均值不代表全年收益率。'
  }
]
