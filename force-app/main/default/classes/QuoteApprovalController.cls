public without sharing class QuoteApprovalController {

    @AuraEnabled(cacheable=true)
    public static List<Quote> getPendingQuotes() {
        return [
            SELECT Id, Name, Discount__c, Total_Amount__c, Opportunity.Name
            FROM Quote
            WHERE Approval_Status__c = 'Pending Approval'
            ORDER BY CreatedDate DESC
            LIMIT 200
        ];
    }

    @AuraEnabled
    public static void approveQuote(Id quoteId) {
        Quote q = [
            SELECT Id, Approval_Status__c
            FROM Quote
            WHERE Id = :quoteId
            LIMIT 1
        ];
        q.Approval_Status__c = 'Approved';
        update q;
    }
}