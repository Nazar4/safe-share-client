<template>
  <InfoSupportLayout>
    <template v-slot:header>
      <h1>Terms of Service</h1>
    </template>
    <template v-slot:main-content>
      <div class="service-terms-content">
        <p>Last Updated: April 25, 2025&nbsp;</p>
        <p>Safe Share offers tools to move ideas, such as:</p>
        <ul>
          <li>a service to share files ("Safe Share File Sharing");&nbsp;</li>
          <li>ability to invite members and create groups</li>
          <li>Store any number of files in any size</li>
        </ul>
        <p>
          Your use of and access to our services, software, website(s) (located at www.safe-share.com (including browser
          extensions)), and/or applications ("Services") are governed by these Terms of service ("Terms").
        </p>
        <p>
          The Services may be provided to you online, in the form of a desktop application(s) and may be integrated in a
          third-party service.
        </p>
        <p>
          The Services allow you to upload, submit, store, share, receive, collect, capture, visualize and request
          feedback of your ideas, designs, texts, graphics, videos, data, information, files, presentation decks or
          other content, including permitted and authorized third party content used by you ("Content"). You retain all
          rights in- and responsibility and liability for all Content. Safe Share does not claim ownership of your
          Content.
        </p>
        <p>
          BY ACCESSING OR USING THE SERVICES IN ANY WAY, ACCEPTING THESE TERMS BY CLICKING ON THE "I ACCEPT" BUTTON,
          COMPLETING THE ACCOUNT REGISTRATION PROCESS, BROWSING THE WEBSITE OR DOWNLOADING MOBILE AND/OR DESKTOP
          APPLICATION(S), YOU REPRESENT THAT: (1) YOU HAVE READ, UNDERSTAND, AND AGREE TO BE BOUND BY THESE TERMS; (2)
          YOU ARE AT LEAST SIXTEEN (16) YEARS OLD; (3) YOU ARE NOT BARRED FROM USING THE SERVICES UNDER THE LAWS OF THE
          UNITED STATES, THE NETHERLANDS, YOUR PLACE OF RESIDENCE OR ANY OTHER APPLICABLE JURISDICTION; AND (4) YOU HAVE
          THE AUTHORITY TO ENTER INTO THESE TERMS PERSONALLY OR, IF YOU ARE ACCESSING OR USING THE SERVICE ON BEHALF OF
          AN ENTITY, ON BEHALF OF THE ENTITY IDENTIFIED IN THE ACCOUNT REGISTRATION PROCESS. IF THE INDIVIDUAL ENTERING
          INTO THESE TERMS IS DOING SO ON BEHALF OF AN ENTITY, ALL REFERENCES TO "<strong>YOU</strong>" OR
          "<strong>YOUR</strong>" IN THESE TERMS WILL ALSO BE DEEMED TO REFER TO SUCH ENTITY. IF YOU DO NOT AGREE TO BE
          BOUND BY THESE TERMS, YOU MAY NOT ACCESS OR USE THE SERVICES.
        </p>
        <p>
          FOR ALL OF OUR US USERS: PLEASE BE AWARE THAT SECTION 17 CONTAINS PROVISIONS GOVERNING HOW TO RESOLVE DISPUTES
          BETWEEN YOU AND WETRANSFER. AMONG OTHER THINGS, SECTION 17 INCLUDES AN AGREEMENT TO ARBITRATE WHICH REQUIRES,
          WITH LIMITED EXCEPTIONS, THAT ALL DISPUTES BETWEEN YOU AND US WILL BE RESOLVED BY BINDING AND FINAL
          ARBITRATION.&nbsp; SECTION 17 ALSO CONTAINS A CLASS ACTION AND JURY TRIAL WAIVER.&nbsp; PLEASE READ SECTION 17
          CAREFULLY. UNLESS YOU OPT OUT OF THE ARBITRATION AGREEMENT WITHIN 30 DAYS IN ACCORDANCE WITH CLAUSE 17.10
          (30-DAY RIGHT TO OPT OUT): (1) YOU WILL ONLY BE PERMITTED TO PURSUE DISPUTES OR CLAIMS AND SEEK RELIEF AGAINST
          US ON AN INDIVIDUAL BASIS, NOT AS A PLAINTIFF OR CLASS MEMBER IN ANY CLASS OR REPRESENTATIVE ACTION OR
          PROCEEDING, AND YOU WAIVE YOUR RIGHT TO PARTICIPATE IN A CLASS ACTION LAWSUIT OR CLASS-WIDE ARBITRATION; AND
          (2) YOU ARE WAIVING YOUR RIGHT TO PURSUE DISPUTES OR CLAIMS AND SEEK RELIEF IN A COURT OF LAW AND TO HAVE A
          JURY TRIAL.
        </p>
      </div>
    </template>
  </InfoSupportLayout>
</template>

<script setup>
import InfoSupportLayout from './InfoSupportLayout.vue'
</script>

<style scoped lang="css">
.service-terms-content {
  & > * {
    color: var(--ss-primary-700);
    margin-bottom: var(--ss-size-300);
  }

  & > ul {
    padding-left: var(--ss-size-300);
    list-style-type: disc;
  }
}
</style>
