export interface TradeStats{
    totalTransactions: number,
    totalValue: number,
    uniqueCompanies: number,
    // Optional until the backend with today's stats is deployed.
    todayCount?: number,
    todayValue?: number,
}
