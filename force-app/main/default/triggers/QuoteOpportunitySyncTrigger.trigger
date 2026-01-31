trigger QuoteOpportunitySyncTrigger on Quote (after insert, after update) {
    QuoteOpportunitySyncHandler.handleAfterInsertOrUpdate(
        Trigger.new,
        Trigger.oldMap
    );
}