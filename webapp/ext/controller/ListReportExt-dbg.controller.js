
sap.ui.controller("com.chobani.zhist_680_kdb.ext.controller.ListReportExt", {
  onInit: function () {
    // Excel toggle (avoid optional chaining)
    var oLR = this.getView().byId("listReport");
    if (oLR) {
      oLR.setProperty("useExportToExcel", true);
    }

    var oSFB = this._findSmartFilterBar();
    if (!oSFB) { return; }

    // Wait until SFB is initialized
    if (oSFB.attachInitialise) {
      oSFB.attachInitialise(function () {
        this._setTodayEQ(oSFB);
      }.bind(this));
    } else {
      this._setTodayEQ(oSFB);
    }
  },

  // Single date (EQ) default for CreatedDate
  _setTodayEQ: function (oSFB) {
    var sDateProp = "CreatedDate"; // from your $metadata (Edm.DateTime with display-format Date)

    // Do not overwrite if user/variant already set it
    var oFD = oSFB.getFilterData() || {};
    var aRanges = (oFD[sDateProp] && oFD[sDateProp].ranges) || [];
    if (aRanges.length > 0) { return; }

    // Build a SINGLE-DATE range: operation = "EQ", value1 = Date object
    var oFilterData = {};
    oFilterData[sDateProp] = {
      ranges: [{
        operation: "EQ",
        value1: new Date(),
        exclude: false
      }]
    };

    // Apply; second arg true = replace existing values for provided fields
    oSFB.setFilterData(oFilterData, true);
  },

  // Robust SmartFilterBar finder in ES5
  _findSmartFilterBar: function () {
    var oView = this.getView();
    var oSFB = null;

    // Try common FE LR IDs first
    oSFB = oView.byId("listReportFilterBar");
    if (oSFB) { return oSFB; }

    oSFB = oView.byId("template::SmartFilterBar");
    if (oSFB) { return oSFB; }

    // Fallback: search by type (no arrow, no optional chaining)
    var aCtrls = oView.findAggregatedObjects(true, function (oCtrl) {
      return oCtrl && oCtrl.isA && oCtrl.isA("sap.ui.comp.smartfilterbar.SmartFilterBar");
    });
    return (aCtrls && aCtrls.length > 0) ? aCtrls[0] : null;
  }
});
