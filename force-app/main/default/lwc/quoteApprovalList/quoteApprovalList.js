import { LightningElement, wire } from 'lwc';
import getPendingQuotes from '@salesforce/apex/QuoteApprovalController.getPendingQuotes';
import approveQuote from '@salesforce/apex/QuoteApprovalController.approveQuote';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { refreshApex } from '@salesforce/apex';

export default class QuoteApprovalList extends LightningElement {
    quotes = [];
    wiredResult;

    columns = [
        { label: 'Quote Name', fieldName: 'Name' },
        { label: 'Opportunity', fieldName: 'opportunityName' },
        { label: 'Discount', fieldName: 'Discount__c', type: 'number' },
        { label: 'Total Amount', fieldName: 'Total_Amount__c', type: 'currency' },
        {
            type: 'button',
            typeAttributes: {
                label: 'Approve',
                name: 'approve',
                variant: 'brand'
            }
        }
    ];

    @wire(getPendingQuotes)
    wiredQuotes(result) {
        this.wiredResult = result;
        if (result.data) {
            // lightning-datatable NO soporta "Opportunity.Name" directo,
            // por eso armamos un campo plano: opportunityName
            this.quotes = result.data.map(q => ({
                ...q,
                opportunityName: q.Opportunity ? q.Opportunity.Name : ''
            }));
        }
    }

    handleRowAction(event) {
        const actionName = event.detail.action.name;
        const row = event.detail.row;

        if (actionName === 'approve') {
            approveQuote({ quoteId: row.Id })
                .then(() => {
                    this.dispatchEvent(
                        new ShowToastEvent({
                            title: 'Success',
                            message: 'Quote approved',
                            variant: 'success'
                        })
                    );
                    return refreshApex(this.wiredResult);
                })
                .catch(error => {
                    this.dispatchEvent(
                        new ShowToastEvent({
                            title: 'Error',
                            message: error.body ? error.body.message : 'Unknown error',
                            variant: 'error'
                        })
                    );
                });
        }
    }
}